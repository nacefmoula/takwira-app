package com.football.matchup.service;

import com.football.matchup.entity.Conversation;
import com.football.matchup.entity.Message;
import com.football.matchup.dto.messaging.ConversationResponse;
import com.football.matchup.dto.messaging.MessageResponse;
import com.football.matchup.repository.ConversationRepository;
import com.football.matchup.repository.MessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ConversationService {

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private MessageRepository messageRepository;

    public List<ConversationResponse> getUserConversations(String userId) {
        List<Conversation> conversations = conversationRepository
                .findByParticipantIdsContaining(userId);

        // Sort by last message time (most recent first)
        conversations.sort((c1, c2) -> {
            if (c1.getLastMessageAt() == null && c2.getLastMessageAt() == null) return 0;
            if (c1.getLastMessageAt() == null) return 1;
            if (c2.getLastMessageAt() == null) return -1;
            return c2.getLastMessageAt().compareTo(c1.getLastMessageAt());
        });

        return conversations.stream()
                .map(conv -> convertToConversationResponse(conv, userId))
                .collect(Collectors.toList());
    }

    public Optional<ConversationResponse> getConversation(String conversationId, String userId) {
        Optional<Conversation> conversationOpt = conversationRepository.findById(conversationId);
        
        if (conversationOpt.isPresent()) {
            Conversation conversation = conversationOpt.get();
            
            // Verify user is participant
            if (!conversation.getParticipantIds().contains(userId)) {
                throw new RuntimeException("Access denied to conversation");
            }
            
            return Optional.of(convertToConversationResponse(conversation, userId));
        }
        
        return Optional.empty();
    }

    public void deleteConversation(String conversationId, String userId) {
        Optional<Conversation> conversationOpt = conversationRepository.findById(conversationId);
        
        if (conversationOpt.isPresent()) {
            Conversation conversation = conversationOpt.get();
            
            // Verify user is participant
            if (!conversation.getParticipantIds().contains(userId)) {
                throw new RuntimeException("Access denied to conversation");
            }
            
            // Delete all messages in conversation
            List<Message> messages = messageRepository.findByConversationIdOrderBySentAtAsc(conversationId);
            messageRepository.deleteAll(messages);
            
            // Delete conversation
            conversationRepository.delete(conversation);
        }
    }

    public long getTotalUnreadCount(String userId) {
        List<Conversation> conversations = conversationRepository
                .findByParticipantIdsContaining(userId);

        return conversations.stream()
                .mapToLong(conv -> {
                    if (conv.getUnreadCounts() != null) {
                        return conv.getUnreadCounts().getOrDefault(userId, 0);
                    }
                    return 0;
                })
                .sum();
    }

    private ConversationResponse convertToConversationResponse(Conversation conversation, String currentUserId) {
        MessageResponse lastMessage = null;
        
        if (conversation.getLastMessageContent() != null) {
            lastMessage = new MessageResponse();
            lastMessage.setContent(conversation.getLastMessageContent());
            lastMessage.setSenderId(conversation.getLastMessageSenderId());
            lastMessage.setSentAt(conversation.getLastMessageAt());
            
            // Set sender name from participant names
            if (conversation.getParticipantNames() != null) {
                lastMessage.setSenderName(conversation.getParticipantNames()
                        .get(conversation.getLastMessageSenderId()));
            }
        }

        // Get unread count for current user
        Integer unreadCount = 0;
        if (conversation.getUnreadCounts() != null) {
            unreadCount = conversation.getUnreadCounts().getOrDefault(currentUserId, 0);
        }

        return new ConversationResponse(
                conversation.getId(),
                conversation.getParticipantIds(),
                conversation.getParticipantNames(),
                conversation.getParticipantAvatars(),
                conversation.getLastMessageAt(),
                lastMessage,
                conversation.getRelatedMatchId(),
                conversation.getRelatedMatchTitle(),
                unreadCount
        );
    }
}
