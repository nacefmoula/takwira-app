package com.football.matchup.repository;

import com.football.matchup.entity.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Repository for persistent notification storage
 */
@Repository
public interface NotificationRepository extends MongoRepository<Notification, String> {
    
    /**
     * Find all notifications for a user, ordered by creation date (newest first)
     */
    List<Notification> findByUserIdOrderByCreatedAtDesc(String userId);
    
    /**
     * Find all notifications for a user with pagination
     */
    Page<Notification> findByUserIdOrderByCreatedAtDesc(String userId, Pageable pageable);
    
    /**
     * Find unread notifications for a user
     */
    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(String userId);
    
    /**
     * Count unread notifications for a user
     */
    long countByUserIdAndIsReadFalse(String userId);
    
    /**
     * Find notifications created after a specific date
     */
    List<Notification> findByUserIdAndCreatedAtAfterOrderByCreatedAtDesc(String userId, LocalDateTime after);
    
    /**
     * Find notifications by type for a user
     */
    List<Notification> findByUserIdAndTypeOrderByCreatedAtDesc(String userId, String type);
    
    /**
     * Delete old notifications (cleanup job)
     */
    @Query("{'createdAt': {$lt: ?0}}")
    List<Notification> findByCreatedAtBefore(LocalDateTime before);
    
    /**
     * Delete old notifications (cleanup - older than specified date)
     */
    void deleteByCreatedAtBefore(LocalDateTime before);
}
