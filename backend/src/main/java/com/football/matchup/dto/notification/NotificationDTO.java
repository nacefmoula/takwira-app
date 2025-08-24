package com.football.matchup.dto.notification;

import java.time.LocalDateTime;

/**
 * Data Transfer Object for real-time notifications
 * Used for WebSocket messaging and push notifications
 */
public class NotificationDTO {
    
    public enum NotificationType {
        MATCH_STATUS_CHANGE,    // Match confirmed, cancelled, completed
        PARTICIPANT_JOINED,     // Someone joined your match
        PARTICIPANT_LEFT,       // Someone left your match
        GROUP_INVITATION,       // Invited to join a group
        GROUP_ACCEPTED,         // Your group invitation was accepted
        NEW_MESSAGE,            // New direct message received
        MATCH_REMINDER,         // Match starting in 30 minutes
        MATCH_REQUEST,          // Someone wants to join your match
        SYSTEM_ANNOUNCEMENT     // System-wide announcements
    }
    
    private String id;
    private String userId;
    private NotificationType type;
    private String title;
    private String message;
    private String actionUrl;
    private Object data; // Additional data payload
    private LocalDateTime timestamp;
    private boolean read;
    
    // Constructors
    public NotificationDTO() {}
    
    public NotificationDTO(String userId, NotificationType type, String title, String message) {
        this.userId = userId;
        this.type = type;
        this.title = title;
        this.message = message;
        this.timestamp = LocalDateTime.now();
        this.read = false;
    }
    
    public NotificationDTO(String userId, NotificationType type, String title, String message, String actionUrl, Object data) {
        this(userId, type, title, message);
        this.actionUrl = actionUrl;
        this.data = data;
    }
    
    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
    
    public NotificationType getType() { return type; }
    public void setType(NotificationType type) { this.type = type; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public String getActionUrl() { return actionUrl; }
    public void setActionUrl(String actionUrl) { this.actionUrl = actionUrl; }
    
    public Object getData() { return data; }
    public void setData(Object data) { this.data = data; }
    
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    
    public boolean isRead() { return read; }
    public void setRead(boolean read) { this.read = read; }
}
