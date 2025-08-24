package com.football.matchup.dto.messaging;

import java.time.LocalDateTime;

public class MessageResponse {
    private String id;
    private String conversationId;
    private String senderId;
    private String senderName;
    private String receiverId;
    private String receiverName;
    private String content;
    private String messageType;
    private LocalDateTime sentAt;
    private Boolean isRead;
    private LocalDateTime readAt;
    private String relatedMatchId;
    private String relatedMatchTitle;

    public MessageResponse() {}

    public MessageResponse(String id, String conversationId, String senderId, String senderName,
                          String receiverId, String receiverName, String content, String messageType,
                          LocalDateTime sentAt, Boolean isRead, LocalDateTime readAt,
                          String relatedMatchId, String relatedMatchTitle) {
        this.id = id;
        this.conversationId = conversationId;
        this.senderId = senderId;
        this.senderName = senderName;
        this.receiverId = receiverId;
        this.receiverName = receiverName;
        this.content = content;
        this.messageType = messageType;
        this.sentAt = sentAt;
        this.isRead = isRead;
        this.readAt = readAt;
        this.relatedMatchId = relatedMatchId;
        this.relatedMatchTitle = relatedMatchTitle;
    }

    // Getters and setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }

    public String getSenderId() { return senderId; }
    public void setSenderId(String senderId) { this.senderId = senderId; }

    public String getSenderName() { return senderName; }
    public void setSenderName(String senderName) { this.senderName = senderName; }

    public String getReceiverId() { return receiverId; }
    public void setReceiverId(String receiverId) { this.receiverId = receiverId; }

    public String getReceiverName() { return receiverName; }
    public void setReceiverName(String receiverName) { this.receiverName = receiverName; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getMessageType() { return messageType; }
    public void setMessageType(String messageType) { this.messageType = messageType; }

    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }

    public Boolean getIsRead() { return isRead; }
    public void setIsRead(Boolean isRead) { this.isRead = isRead; }

    public LocalDateTime getReadAt() { return readAt; }
    public void setReadAt(LocalDateTime readAt) { this.readAt = readAt; }

    public String getRelatedMatchId() { return relatedMatchId; }
    public void setRelatedMatchId(String relatedMatchId) { this.relatedMatchId = relatedMatchId; }

    public String getRelatedMatchTitle() { return relatedMatchTitle; }
    public void setRelatedMatchTitle(String relatedMatchTitle) { this.relatedMatchTitle = relatedMatchTitle; }
}
