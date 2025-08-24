package com.football.matchup.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Service for database optimization and performance monitoring
 */
@Service
public class DatabaseOptimizationService {

    @Autowired
    private MongoTemplate mongoTemplate;

    /**
     * Check database collection sizes
     */
    public Map<String, Object> getDatabaseStats() {
        try {
            // Get collection stats
            long userCount = mongoTemplate.getCollection("users").estimatedDocumentCount();
            long matchCount = mongoTemplate.getCollection("matches").estimatedDocumentCount();
            long groupCount = mongoTemplate.getCollection("matchGroups").estimatedDocumentCount();
            long messageCount = mongoTemplate.getCollection("messages").estimatedDocumentCount();
            long conversationCount = mongoTemplate.getCollection("conversations").estimatedDocumentCount();

            return Map.of(
                "users", userCount,
                "matches", matchCount,
                "matchGroups", groupCount,
                "messages", messageCount,
                "conversations", conversationCount,
                "timestamp", LocalDateTime.now()
            );
        } catch (Exception e) {
            return Map.of("error", "Failed to get database stats: " + e.getMessage());
        }
    }

    /**
     * Check if indexes are being used effectively
     */
    public Map<String, Object> getIndexStats() {
        try {
            // This would require MongoDB admin privileges to get detailed index stats
            // For now, return basic index information
            return Map.of(
                "status", "Index monitoring requires MongoDB profiling to be enabled",
                "recommendation", "Enable MongoDB profiling to monitor slow queries",
                "timestamp", LocalDateTime.now()
            );
        } catch (Exception e) {
            return Map.of("error", "Failed to get index stats: " + e.getMessage());
        }
    }

    /**
     * Perform database cleanup operations
     */
    public Map<String, Object> performCleanup() {
        try {
            int cleanedItems = 0;

            // Clean up old expired matches (older than 7 days)
            LocalDateTime cutoffDate = LocalDateTime.now().minusDays(7);
            Query expiredMatchQuery = new Query(
                Criteria.where("matchDate").lt(cutoffDate)
                .and("status").in("CANCELLED", "COMPLETED")
            );
            
            // Note: In production, you might want to archive rather than delete
            long deletedMatches = mongoTemplate.remove(expiredMatchQuery, "matches").getDeletedCount();
            cleanedItems += deletedMatches;

            // Clean up very old messages (older than 90 days) if needed
            LocalDateTime messageCutoff = LocalDateTime.now().minusDays(90);
            Query oldMessageQuery = new Query(
                Criteria.where("sentAt").lt(messageCutoff)
            );
            // Uncomment if you want to clean old messages
            // long deletedMessages = mongoTemplate.remove(oldMessageQuery, "messages").getDeletedCount();
            // cleanedItems += deletedMessages;

            return Map.of(
                "cleanedMatches", deletedMatches,
                "totalCleaned", cleanedItems,
                "timestamp", LocalDateTime.now(),
                "status", "Cleanup completed successfully"
            );

        } catch (Exception e) {
            return Map.of(
                "error", "Cleanup failed: " + e.getMessage(),
                "timestamp", LocalDateTime.now()
            );
        }
    }

    /**
     * Get performance recommendations
     */
    public List<String> getPerformanceRecommendations() {
        return List.of(
            "Use paginated queries instead of findAll() for large datasets",
            "Implement caching for frequently accessed data",
            "Consider archiving old completed matches",
            "Monitor query performance with MongoDB profiling",
            "Use compound indexes for complex queries",
            "Implement connection pooling optimization",
            "Consider read replicas for heavy read workloads",
            "Regular index maintenance and optimization"
        );
    }

    /**
     * Validate critical indexes exist
     */
    public Map<String, Object> validateIndexes() {
        try {
            // Check if critical collections have indexes
            boolean hasUserIndexes = mongoTemplate.getCollection("users").listIndexes().iterator().hasNext();
            boolean hasMatchIndexes = mongoTemplate.getCollection("matches").listIndexes().iterator().hasNext();
            boolean hasMessageIndexes = mongoTemplate.getCollection("messages").listIndexes().iterator().hasNext();

            return Map.of(
                "userIndexes", hasUserIndexes,
                "matchIndexes", hasMatchIndexes,
                "messageIndexes", hasMessageIndexes,
                "status", "Index validation completed",
                "timestamp", LocalDateTime.now()
            );
        } catch (Exception e) {
            return Map.of("error", "Index validation failed: " + e.getMessage());
        }
    }
}
