package com.football.matchup.service;

import com.football.matchup.entity.Message;
import com.football.matchup.entity.Conversation;
import com.football.matchup.entity.User;
import com.football.matchup.entity.Match;
import com.football.matchup.dto.messaging.MessageRequest;
import com.football.matchup.dto.messaging.MessageResponse;
import com.football.matchup.dto.messaging.MessageThreadResponse;
import com.football.matchup.repository.MessageRepository;
import com.football.matchup.repository.ConversationRepository;
import com.football.matchup.repository.UserRepository;
import com.football.matchup.repository.MatchRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;
import java.util.Arrays;
import java.util.Collections;
import java.util.stream.Collectors;

@Service
@Transactional
public class MessageService {
    private static final Logger logger = LoggerFactory.getLogger(MessageService.class);

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MatchRepository matchRepository;

    public MessageResponse sendMessage(String senderId, MessageRequest request) {
        logger.info("Attempting to send message from sender: {} to receiver: {}", 
                   senderId, request.getReceiverId());
        logger.debug("Message details - Content length: {}, Type: {}, Related Match: {}", 
                    request.getContent() != null ? request.getContent().length() : 0,
                    request.getMessageType(), 
                    request.getRelatedMatchId());
        
        // Validate basic required fields
        if (senderId == null || senderId.trim().isEmpty()) {
            throw new RuntimeException("Sender ID is required");
        }
        if (request.getReceiverId() == null || request.getReceiverId().trim().isEmpty()) {
            throw new RuntimeException("Receiver ID is required");
        }
        if (request.getContent() == null || request.getContent().trim().isEmpty()) {
            throw new RuntimeException("Message content is required");
        }
        if (request.getMessageType() == null || request.getMessageType().trim().isEmpty()) {
            throw new RuntimeException("Message type is required");
        }
        
        // Validate sender exists
        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new RuntimeException("Sender not found with ID: " + senderId));
        logger.debug("Sender validated: {} {}", sender.getFirstName(), sender.getLastName());

        // Validate receiver exists
        User receiver = userRepository.findById(request.getReceiverId())
                .orElseThrow(() -> new RuntimeException("Receiver not found with ID: " + request.getReceiverId()));
        logger.debug("Receiver validated: {} {}", receiver.getFirstName(), receiver.getLastName());

        // Get or create conversation
        Conversation conversation = getOrCreateConversation(senderId, request.getReceiverId(), 
                request.getRelatedMatchId());

        // Get match details if related
        String relatedMatchTitle = null;
        if (request.getRelatedMatchId() != null) {
            Optional<Match> match = matchRepository.findById(request.getRelatedMatchId());
            relatedMatchTitle = match.map(Match::getTitle).orElse(null);
        }

        // Validate and parse message type
        Message.MessageType messageType;
        try {
            messageType = Message.MessageType.valueOf(request.getMessageType());
            logger.debug("Message type validated: {}", messageType);
        } catch (IllegalArgumentException e) {
            logger.warn("Invalid message type provided: {}", request.getMessageType());
            throw new RuntimeException("Invalid message type: " + request.getMessageType() + 
                    ". Valid types are: " + java.util.Arrays.toString(Message.MessageType.values()));
        }

        // Create message
        Message message = new Message();
        message.setConversationId(conversation.getId());
        message.setSenderId(senderId);
        message.setSenderName(sender.getFirstName() + " " + sender.getLastName());
        message.setReceiverId(request.getReceiverId());
        message.setReceiverName(receiver.getFirstName() + " " + receiver.getLastName());
        message.setContent(request.getContent());
        message.setMessageType(messageType);
        message.setRelatedMatchId(request.getRelatedMatchId());
        message.setRelatedMatchTitle(relatedMatchTitle);
        message.setSentAt(LocalDateTime.now());

        // Save message
        message = messageRepository.save(message);

        // Update conversation
        updateConversationWithNewMessage(conversation, message);

        return convertToMessageResponse(message);
    }

    public MessageThreadResponse getConversationMessages(String conversationId, String userId, 
                                                        int page, int size) {
        // Verify user is participant in conversation
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found"));

        if (!conversation.getParticipantIds().contains(userId)) {
            throw new RuntimeException("Access denied to conversation");
        }

        // Get paginated messages
        Pageable pageable = PageRequest.of(page, size);
        Page<Message> messagePage = messageRepository.findByConversationIdOrderBySentAtDesc(
                conversationId, pageable);

        List<MessageResponse> messages = messagePage.getContent().stream()
                .map(this::convertToMessageResponse)
                .collect(Collectors.toList());

        // Reverse to show oldest first
        Collections.reverse(messages);

        return new MessageThreadResponse(
                conversationId,
                messages,
                messagePage.hasNext(),
                (int) messagePage.getTotalElements()
        );
    }

    public void markConversationAsRead(String conversationId, String userId) {
        // Get unread messages for this user in this conversation
        List<Message> unreadMessages = messageRepository
                .findUnreadMessagesByConversationIdAndReceiverId(conversationId, userId);

        // Mark all as read
        LocalDateTime now = LocalDateTime.now();
        for (Message message : unreadMessages) {
            message.setIsRead(true);
            message.setReadAt(now);
        }

        if (!unreadMessages.isEmpty()) {
            messageRepository.saveAll(unreadMessages);

            // Update conversation unread count
            Optional<Conversation> convOpt = conversationRepository.findById(conversationId);
            if (convOpt.isPresent()) {
                Conversation conversation = convOpt.get();
                Map<String, Integer> unreadCounts = conversation.getUnreadCounts();
                if (unreadCounts != null) {
                    unreadCounts.put(userId, 0);
                    conversation.setUnreadCounts(unreadCounts);
                    conversationRepository.save(conversation);
                }
            }
        }
    }

    public long getUnreadMessageCount(String userId) {
        return messageRepository.countUnreadMessagesByReceiverId(userId);
    }

    private Conversation getOrCreateConversation(String userId1, String userId2, String relatedMatchId) {
        // Try to find existing conversation
        Optional<Conversation> existingConv = conversationRepository.findByParticipants(userId1, userId2);
        
        if (existingConv.isPresent()) {
            return existingConv.get();
        }

        // Create new conversation
        User user1 = userRepository.findById(userId1).orElseThrow();
        User user2 = userRepository.findById(userId2).orElseThrow();

        Conversation conversation = new Conversation();
        conversation.setParticipantIds(Arrays.asList(userId1, userId2));

        Map<String, String> participantNames = new HashMap<>();
        participantNames.put(userId1, user1.getFirstName() + " " + user1.getLastName());
        participantNames.put(userId2, user2.getFirstName() + " " + user2.getLastName());
        conversation.setParticipantNames(participantNames);

        Map<String, String> participantAvatars = new HashMap<>();
        if (user1.getProfileImage() != null) {
            participantAvatars.put(userId1, user1.getProfileImage());
        }
        if (user2.getProfileImage() != null) {
            participantAvatars.put(userId2, user2.getProfileImage());
        }
        conversation.setParticipantAvatars(participantAvatars);

        // Initialize unread counts
        Map<String, Integer> unreadCounts = new HashMap<>();
        unreadCounts.put(userId1, 0);
        unreadCounts.put(userId2, 0);
        conversation.setUnreadCounts(unreadCounts);

        // Set match details if provided
        if (relatedMatchId != null) {
            conversation.setRelatedMatchId(relatedMatchId);
            Optional<Match> match = matchRepository.findById(relatedMatchId);
            conversation.setRelatedMatchTitle(match.map(Match::getTitle).orElse(null));
        }

        return conversationRepository.save(conversation);
    }

    private void updateConversationWithNewMessage(Conversation conversation, Message message) {
        conversation.setLastMessageAt(message.getSentAt());
        conversation.setLastMessageContent(message.getContent());
        conversation.setLastMessageSenderId(message.getSenderId());

        // Update unread count for receiver
        Map<String, Integer> unreadCounts = conversation.getUnreadCounts();
        if (unreadCounts == null) {
            unreadCounts = new HashMap<>();
        }
        String receiverId = message.getReceiverId();
        unreadCounts.put(receiverId, unreadCounts.getOrDefault(receiverId, 0) + 1);
        conversation.setUnreadCounts(unreadCounts);

        conversationRepository.save(conversation);
    }

    private MessageResponse convertToMessageResponse(Message message) {
        return new MessageResponse(
                message.getId(),
                message.getConversationId(),
                message.getSenderId(),
                message.getSenderName(),
                message.getReceiverId(),
                message.getReceiverName(),
                message.getContent(),
                message.getMessageType().name(),
                message.getSentAt(),
                message.getIsRead(),
                message.getReadAt(),
                message.getRelatedMatchId(),
                message.getRelatedMatchTitle()
                
        );
    }
}
