package com.football.matchup.dto.messaging;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class ConversationResponse {
    private String id;
    private List<String> participantIds;
    private Map<String, String> participantNames;
    private Map<String, String> participantAvatars;
    private LocalDateTime lastMessageAt;
    private MessageResponse lastMessage;
    private String relatedMatchId;
    private String relatedMatchTitle;
    private Integer unreadCount;

    public ConversationResponse() {}

    public ConversationResponse(String id, List<String> participantIds, Map<String, String> participantNames,
                               Map<String, String> participantAvatars, LocalDateTime lastMessageAt,
                               MessageResponse lastMessage, String relatedMatchId, String relatedMatchTitle,
                               Integer unreadCount) {
        this.id = id;
        this.participantIds = participantIds;
        this.participantNames = participantNames;
        this.participantAvatars = participantAvatars;
        this.lastMessageAt = lastMessageAt;
        this.lastMessage = lastMessage;
        this.relatedMatchId = relatedMatchId;
        this.relatedMatchTitle = relatedMatchTitle;
        this.unreadCount = unreadCount;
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

    public LocalDateTime getLastMessageAt() { return lastMessageAt; }
    public void setLastMessageAt(LocalDateTime lastMessageAt) { this.lastMessageAt = lastMessageAt; }

    public MessageResponse getLastMessage() { return lastMessage; }
    public void setLastMessage(MessageResponse lastMessage) { this.lastMessage = lastMessage; }

    public String getRelatedMatchId() { return relatedMatchId; }
    public void setRelatedMatchId(String relatedMatchId) { this.relatedMatchId = relatedMatchId; }

    public String getRelatedMatchTitle() { return relatedMatchTitle; }
    public void setRelatedMatchTitle(String relatedMatchTitle) { this.relatedMatchTitle = relatedMatchTitle; }

    public Integer getUnreadCount() { return unreadCount; }
    public void setUnreadCount(Integer unreadCount) { this.unreadCount = unreadCount; }
}
