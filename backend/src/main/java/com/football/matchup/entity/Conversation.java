package com.football.matchup.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Document(collection = "conversations")
public class Conversation {
    
    @Id
    private String id;
    
    private List<String> participantIds;
    private Map<String, String> participantNames; // userId -> name mapping
    private Map<String, String> participantAvatars; // userId -> avatar URL mapping
    private LocalDateTime createdAt;
    private LocalDateTime lastMessageAt;
    private String lastMessageContent;
    private String lastMessageSenderId;
    private String relatedMatchId;
    private String relatedMatchTitle;
    private Map<String, Integer> unreadCounts; // userId -> unread count mapping
    
    public Conversation() {
        this.createdAt = LocalDateTime.now();
        this.lastMessageAt = LocalDateTime.now();
    }

    public Conversation(List<String> participantIds, Map<String, String> participantNames, 
                       Map<String, String> participantAvatars, String relatedMatchId, 
                       String relatedMatchTitle, Map<String, Integer> unreadCounts) {
        this();
        this.participantIds = participantIds;
        this.participantNames = participantNames;
        this.participantAvatars = participantAvatars;
        this.relatedMatchId = relatedMatchId;
        this.relatedMatchTitle = relatedMatchTitle;
        this.unreadCounts = unreadCounts;
    }

    // Getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public List<String> getParticipantIds() { return participantIds; }
    public void setParticipantIds(List<String> participantIds) { this.participantIds = participantIds; }

    public Map<String, String> getParticipantNames() { return participantNames; }
    public void setParticipantNames(Map<String, String> participantNames) { this.participantNames = participantNames; }

    public Map<String, String> getParticipantAvatars() { return participantAvatars; }
    public void setParticipantAvatars(Map<String, String> participantAvatars) { this.participantAvatars = participantAvatars; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getLastMessageAt() { return lastMessageAt; }
    public void setLastMessageAt(LocalDateTime lastMessageAt) { this.lastMessageAt = lastMessageAt; }

    public String getLastMessageContent() { return lastMessageContent; }
    public void setLastMessageContent(String lastMessageContent) { this.lastMessageContent = lastMessageContent; }

    public String getLastMessageSenderId() { return lastMessageSenderId; }
    public void setLastMessageSenderId(String lastMessageSenderId) { this.lastMessageSenderId = lastMessageSenderId; }

    public String getRelatedMatchId() { return relatedMatchId; }
    public void setRelatedMatchId(String relatedMatchId) { this.relatedMatchId = relatedMatchId; }

    public String getRelatedMatchTitle() { return relatedMatchTitle; }
    public void setRelatedMatchTitle(String relatedMatchTitle) { this.relatedMatchTitle = relatedMatchTitle; }

    public Map<String, Integer> getUnreadCounts() { return unreadCounts; }
    public void setUnreadCounts(Map<String, Integer> unreadCounts) { this.unreadCounts = unreadCounts; }
}
