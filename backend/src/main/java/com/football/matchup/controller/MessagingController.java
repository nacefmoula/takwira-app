package com.football.matchup.controller;

import com.football.matchup.dto.messaging.ConversationResponse;
import com.football.matchup.dto.messaging.MessageRequest;
import com.football.matchup.dto.messaging.MessageResponse;
import com.football.matchup.dto.messaging.MessageThreadResponse;
import com.football.matchup.service.MessageService;
import com.football.matchup.service.ConversationService;
import com.football.matchup.entity.User;
import com.football.matchup.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CrossOrigin;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/messaging")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:4201"})
public class MessagingController {

    @Autowired
    private MessageService messageService;

    @Autowired
    private ConversationService conversationService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/send")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> sendMessage(@Valid @RequestBody MessageRequest request, 
                                       HttpServletRequest httpRequest) {
        try {
            String senderId = getUserIdFromToken(httpRequest);
            MessageResponse message = messageService.sendMessage(senderId, request);
            return ResponseEntity.ok(message);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse("Failed to send message: " + e.getMessage()));
        }
    }

    @GetMapping("/conversations")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> getUserConversations(HttpServletRequest request) {
        try {
            String userId = getUserIdFromToken(request);
            List<ConversationResponse> conversations = conversationService.getUserConversations(userId);
            long unreadCount = conversationService.getTotalUnreadCount(userId);
            
            ConversationSummaryResponse summary = new ConversationSummaryResponse(conversations, unreadCount);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch conversations: " + e.getMessage()));
        }
    }

    @GetMapping("/conversations/{conversationId}/messages")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> getConversationMessages(@PathVariable String conversationId,
                                                   @RequestParam(defaultValue = "0") int page,
                                                   @RequestParam(defaultValue = "50") int size,
                                                   HttpServletRequest request) {
        try {
            String userId = getUserIdFromToken(request);
            MessageThreadResponse thread = messageService.getConversationMessages(
                    conversationId, userId, page, size);
            return ResponseEntity.ok(thread);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse("Failed to fetch messages: " + e.getMessage()));
        }
    }

    @PostMapping("/conversations/{conversationId}/mark-read")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> markConversationAsRead(@PathVariable String conversationId,
                                                  HttpServletRequest request) {
        try {
            String userId = getUserIdFromToken(request);
            messageService.markConversationAsRead(conversationId, userId);
            return ResponseEntity.ok(new SuccessResponse("Conversation marked as read"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse("Failed to mark conversation as read: " + e.getMessage()));
        }
    }

    @GetMapping("/conversations/{conversationId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> getConversation(@PathVariable String conversationId,
                                           HttpServletRequest request) {
        try {
            String userId = getUserIdFromToken(request);
            Optional<ConversationResponse> conversation = conversationService.getConversation(conversationId, userId);
            
            if (conversation.isPresent()) {
                return ResponseEntity.ok(conversation.get());
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse("Failed to fetch conversation: " + e.getMessage()));
        }
    }

    @DeleteMapping("/conversations/{conversationId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> deleteConversation(@PathVariable String conversationId,
                                              HttpServletRequest request) {
        try {
            String userId = getUserIdFromToken(request);
            conversationService.deleteConversation(conversationId, userId);
            return ResponseEntity.ok(new SuccessResponse("Conversation deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new ErrorResponse("Failed to delete conversation: " + e.getMessage()));
        }
    }

    @GetMapping("/unread-count")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> getUnreadCount(HttpServletRequest request) {
        try {
            String userId = getUserIdFromToken(request);
            long unreadCount = conversationService.getTotalUnreadCount(userId);
            return ResponseEntity.ok(new UnreadCountResponse(unreadCount));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ErrorResponse("Failed to fetch unread count: " + e.getMessage()));
        }
    }

    private String getUserIdFromToken(HttpServletRequest request) {
        // Use Spring Security context instead of manual JWT parsing
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated()) {
            String username = authentication.getName();
            // Find user by username to get the actual ID
            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found with username: " + username));
            return user.getId();
        }
        throw new RuntimeException("User not authenticated");
    }

    // Response DTOs
    public static class ErrorResponse {
        private String error;
        private long timestamp;

        public ErrorResponse(String error) {
            this.error = error;
            this.timestamp = System.currentTimeMillis();
        }

        public String getError() { return error; }
        public void setError(String error) { this.error = error; }
        
        public long getTimestamp() { return timestamp; }
        public void setTimestamp(long timestamp) { this.timestamp = timestamp; }
    }

    public static class SuccessResponse {
        private String message;
        private long timestamp;

        public SuccessResponse(String message) {
            this.message = message;
            this.timestamp = System.currentTimeMillis();
        }

        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        
        public long getTimestamp() { return timestamp; }
        public void setTimestamp(long timestamp) { this.timestamp = timestamp; }
    }

    public static class ConversationSummaryResponse {
        private List<ConversationResponse> conversations;
        private long totalUnreadCount;

        public ConversationSummaryResponse(List<ConversationResponse> conversations, long totalUnreadCount) {
            this.conversations = conversations;
            this.totalUnreadCount = totalUnreadCount;
        }

        public List<ConversationResponse> getConversations() { return conversations; }
        public void setConversations(List<ConversationResponse> conversations) { this.conversations = conversations; }
        
        public long getTotalUnreadCount() { return totalUnreadCount; }
        public void setTotalUnreadCount(long totalUnreadCount) { this.totalUnreadCount = totalUnreadCount; }
    }

    public static class UnreadCountResponse {
        private long count;

        public UnreadCountResponse(long count) {
            this.count = count;
        }

        public long getCount() { return count; }
        public void setCount(long count) { this.count = count; }
    }
}
