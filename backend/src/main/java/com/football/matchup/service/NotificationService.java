package com.football.matchup.service;

import com.football.matchup.dto.notification.NotificationDTO;
import com.football.matchup.entity.Match;
import com.football.matchup.entity.Notification;
import com.football.matchup.entity.User;
import com.football.matchup.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service for managing real-time notifications with persistent storage
 * Handles WebSocket messaging and notification persistence in MongoDB
 */
@Service
public class NotificationService {
    
    private static final Logger logger = LoggerFactory.getLogger(NotificationService.class);
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    @Autowired
    private NotificationRepository notificationRepository;
    
    // In-memory storage for real-time delivery optimization
    private final Map<String, List<NotificationDTO>> activeUserNotifications = new ConcurrentHashMap<>();
    
    /**
     * Send real-time notification to a specific user with persistent storage
     */
    public void sendToUser(String userId, NotificationDTO notification) {
        try {
            // Save to database for persistence
            Notification persistentNotification = saveNotificationToDatabase(userId, notification);
            
            // Convert to DTO with database ID
            NotificationDTO notificationWithId = convertToDTO(persistentNotification);
            
            // Send via WebSocket for real-time delivery
            messagingTemplate.convertAndSendToUser(
                userId, 
                "/queue/notifications", 
                notificationWithId
            );
            
            logger.info("Notification sent to user {}: {}", userId, notification.getTitle());
        } catch (Exception e) {
            logger.error("Failed to send notification to user {}: {}", userId, e.getMessage());
        }
    }
    
    /**
     * Broadcast notification to all users
     */
    public void broadcastToAll(NotificationDTO notification) {
        try {
            messagingTemplate.convertAndSend("/topic/announcements", notification);
            logger.info("Broadcast notification sent: {}", notification.getTitle());
        } catch (Exception e) {
            logger.error("Failed to broadcast notification: {}", e.getMessage());
        }
    }
    
    /**
     * Send notification to multiple users (e.g., all match participants)
     */
    public void sendToUsers(List<String> userIds, NotificationDTO notification) {
        userIds.forEach(userId -> {
            // Create personalized notification for each user
            NotificationDTO personalNotification = new NotificationDTO(
                userId,
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getActionUrl(),
                notification.getData()
            );
            sendToUser(userId, personalNotification);
        });
    }
    
    /**
     * Get unread notifications for a user from database
     */
    public List<NotificationDTO> getUnreadNotifications(String userId) {
        List<Notification> notifications = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        return notifications.stream()
                .map(this::convertToDTO)
                .toList();
    }
    
    /**
     * Get all notifications for a user with pagination from database
     */
    public List<NotificationDTO> getUserNotifications(String userId, int limit) {
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(
            userId, PageRequest.of(0, limit)
        ).getContent();
        return notifications.stream()
                .map(this::convertToDTO)
                .toList();
    }
    
    /**
     * Get count of unread notifications
     */
    public long getUnreadNotificationCount(String userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }
    
    /**
     * Mark notification as read in database
     */
    public void markAsRead(String userId, String notificationId) {
        notificationRepository.findById(notificationId).ifPresent(notification -> {
            if (notification.getUserId().equals(userId)) {
                notification.setRead(true);
                notificationRepository.save(notification);
            }
        });
    }
    
    /**
     * Mark all notifications as read for a user in database
     */
    public void markAllAsRead(String userId) {
        List<Notification> unreadNotifications = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        unreadNotifications.forEach(notification -> {
            notification.setRead(true);
        });
        notificationRepository.saveAll(unreadNotifications);
    }
    
    /**
     * Save notification to database
     */
    @SuppressWarnings("unchecked")
    private Notification saveNotificationToDatabase(String userId, NotificationDTO notificationDTO) {
        Map<String, Object> data = null;
        if (notificationDTO.getData() instanceof Map) {
            data = (Map<String, Object>) notificationDTO.getData();
        }
        
        Notification notification = new Notification(
            userId,
            notificationDTO.getType().name(),
            notificationDTO.getTitle(),
            notificationDTO.getMessage(),
            notificationDTO.getActionUrl(),
            data
        );
        return notificationRepository.save(notification);
    }
    
    /**
     * Convert database entity to DTO
     */
    private NotificationDTO convertToDTO(Notification notification) {
        Object data = null;
        if (notification.getData() != null) {
            data = notification.getData();
        }
        
        NotificationDTO dto = new NotificationDTO(
            notification.getUserId(),
            NotificationDTO.NotificationType.valueOf(notification.getType()),
            notification.getTitle(),
            notification.getMessage(),
            notification.getActionUrl(),
            data
        );
        dto.setId(notification.getId());
        dto.setRead(notification.isRead());
        dto.setTimestamp(notification.getCreatedAt());
        return dto;
    }
    
    /**
     * Get notifications created after a specific date (for reconnection sync)
     */
    public List<NotificationDTO> getNotificationsSince(String userId, LocalDateTime since) {
        List<Notification> notifications = notificationRepository.findByUserIdAndCreatedAtAfterOrderByCreatedAtDesc(userId, since);
        return notifications.stream()
                .map(this::convertToDTO)
                .toList();
    }
    
    // Utility methods for creating common notifications
    
    public void notifyMatchStatusChange(List<String> participantIds, String matchTitle, String status) {
        NotificationDTO notification = new NotificationDTO(
            null, // Will be set per user
            NotificationDTO.NotificationType.MATCH_STATUS_CHANGE,
            "Match Status Update",
            String.format("Match '%s' status changed to %s", matchTitle, status)
        );
        sendToUsers(participantIds, notification);
    }
    
    public void notifyParticipantJoined(List<String> participantIds, String matchTitle, String playerName) {
        NotificationDTO notification = new NotificationDTO(
            null,
            NotificationDTO.NotificationType.PARTICIPANT_JOINED,
            "New Player Joined",
            String.format("%s joined the match '%s'", playerName, matchTitle)
        );
        sendToUsers(participantIds, notification);
    }
    
    public void notifyParticipantLeft(List<String> participantIds, String matchTitle, String playerName) {
        NotificationDTO notification = new NotificationDTO(
            null,
            NotificationDTO.NotificationType.PARTICIPANT_LEFT,
            "Player Left Match",
            String.format("%s left the match '%s'", playerName, matchTitle)
        );
        sendToUsers(participantIds, notification);
    }
    
    public void notifyMatchReminder(String userId, String matchTitle, LocalDateTime matchTime) {
        NotificationDTO notification = new NotificationDTO(
            userId,
            NotificationDTO.NotificationType.MATCH_REMINDER,
            "Match Starting Soon",
            String.format("Your match '%s' starts in 30 minutes!", matchTitle)
        );
        sendToUser(userId, notification);
    }

    // Convenience methods for common match notifications
    public void sendMatchJoinNotification(String userId, Match match) {
        String message = String.format("You have successfully joined the match at %s on %s", 
            match.getLocation(), match.getMatchDate().toString());
        NotificationDTO notification = new NotificationDTO(
            userId,
            NotificationDTO.NotificationType.MATCH_STATUS_CHANGE,
            "Match Joined Successfully",
            message,
            null,
            Map.of(
                "matchId", match.getId(),
                "location", match.getLocation(),
                "matchDate", match.getMatchDate().toString(),
                "currentParticipants", match.getCurrentParticipants(),
                "maxParticipants", match.getMaxParticipants()
            )
        );
        sendToUser(userId, notification);
    }

    public void sendParticipantJoinNotification(String userId, Match match, User joiningUser) {
        String message = String.format("%s has joined your match at %s", 
            joiningUser.getUsername(), match.getLocation());
        NotificationDTO notification = new NotificationDTO(
            userId,
            NotificationDTO.NotificationType.PARTICIPANT_JOINED,
            "New Player Joined",
            message,
            null,
            Map.of(
                "matchId", match.getId(),
                "joiningUser", joiningUser.getUsername(),
                "location", match.getLocation(),
                "currentParticipants", match.getCurrentParticipants(),
                "maxParticipants", match.getMaxParticipants()
            )
        );
        sendToUser(userId, notification);
    }

    public void sendMatchFullNotification(String userId, Match match) {
        String message = String.format("Your match at %s is now full! Get ready to play.", 
            match.getLocation());
        NotificationDTO notification = new NotificationDTO(
            userId,
            NotificationDTO.NotificationType.MATCH_STATUS_CHANGE,
            "Match is Full",
            message,
            null,
            Map.of(
                "matchId", match.getId(),
                "location", match.getLocation(),
                "matchDate", match.getMatchDate().toString(),
                "status", "FULL"
            )
        );
        sendToUser(userId, notification);
    }

    public void sendParticipantLeaveNotification(String userId, Match match, User leavingUser) {
        String message = String.format("%s has left your match at %s", 
            leavingUser.getUsername(), match.getLocation());
        NotificationDTO notification = new NotificationDTO(
            userId,
            NotificationDTO.NotificationType.PARTICIPANT_LEFT,
            "Player Left Match",
            message,
            null,
            Map.of(
                "matchId", match.getId(),
                "leavingUser", leavingUser.getUsername(),
                "location", match.getLocation(),
                "currentParticipants", match.getCurrentParticipants(),
                "maxParticipants", match.getMaxParticipants()
            )
        );
        sendToUser(userId, notification);
    }

    public void sendMatchReopenedNotification(String userId, Match match) {
        String message = String.format("The match at %s is now open for new players!", 
            match.getLocation());
        NotificationDTO notification = new NotificationDTO(
            userId,
            NotificationDTO.NotificationType.MATCH_STATUS_CHANGE,
            "Match Reopened",
            message,
            null,
            Map.of(
                "matchId", match.getId(),
                "location", match.getLocation(),
                "matchDate", match.getMatchDate().toString(),
                "currentParticipants", match.getCurrentParticipants(),
                "maxParticipants", match.getMaxParticipants(),
                "status", "OPEN"
            )
        );
        sendToUser(userId, notification);
    }
}
