package com.football.matchup.repository;

import com.football.matchup.entity.Message;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.Aggregation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MessageRepository extends MongoRepository<Message, String> {
    
    Page<Message> findByConversationIdOrderBySentAtDesc(String conversationId, Pageable pageable);
    
    List<Message> findByConversationIdOrderBySentAtAsc(String conversationId);
    
    @Query("{ 'receiverId': ?0, 'isRead': false }")
    long countUnreadMessagesByReceiverId(String receiverId);
    
    @Query("{ 'conversationId': ?0, 'receiverId': ?1, 'isRead': false }")
    long countUnreadMessagesByConversationIdAndReceiverId(String conversationId, String receiverId);
    
    @Query("{ 'conversationId': ?0, 'receiverId': ?1, 'isRead': false }")
    List<Message> findUnreadMessagesByConversationIdAndReceiverId(String conversationId, String receiverId);
    
    // Optimized queries with better performance
    @Query(value = "{ 'receiverId': ?0, 'isRead': false }", count = true)
    long countUnreadMessagesOptimized(String receiverId);
    
    // Get messages with time range for better performance
    @Query("{ 'conversationId': ?0, 'sentAt': { $gte: ?1 } }")
    List<Message> findRecentMessagesByConversationId(String conversationId, LocalDateTime since);
    
    // Paginated version of conversation messages
    @Query("{ 'conversationId': ?0 }")
    Page<Message> findByConversationId(String conversationId, Pageable pageable);
    
    // Bulk mark as read operation
    @Query("{ 'conversationId': ?0, 'receiverId': ?1, 'isRead': false }")
    List<Message> findMessagesToMarkAsRead(String conversationId, String receiverId);

    // Aggregation for message statistics
    @Aggregation(pipeline = {
        "{ $match: { receiverId: ?0 } }",
        "{ $group: { _id: '$conversationId', unreadCount: { $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] } }, totalCount: { $sum: 1 } } }"
    })
    List<MessageStats> getMessageStatsByReceiver(String receiverId);
    
    // Inner class for aggregation result
    public static class MessageStats {
        private String conversationId;
        private Long unreadCount;
        private Long totalCount;
        
        // Constructors, getters, and setters
        public MessageStats() {}
        
        public String getConversationId() { return conversationId; }
        public void setConversationId(String conversationId) { this.conversationId = conversationId; }
        
        public Long getUnreadCount() { return unreadCount; }
        public void setUnreadCount(Long unreadCount) { this.unreadCount = unreadCount; }
        
        public Long getTotalCount() { return totalCount; }
        public void setTotalCount(Long totalCount) { this.totalCount = totalCount; }
    }
}
