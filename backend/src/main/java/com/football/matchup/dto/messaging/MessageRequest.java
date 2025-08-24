package com.football.matchup.dto.messaging;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class MessageRequest {
    @NotBlank(message = "Receiver ID is required")
    private String receiverId;
    
    @NotBlank(message = "Message content is required")
    @Size(min = 1, max = 1000, message = "Message content must be between 1 and 1000 characters")
    private String content;
    
    @NotBlank(message = "Message type is required")
    private String messageType;
    
    private String relatedMatchId;

    public MessageRequest() {}

    public MessageRequest(String receiverId, String content, String messageType, String relatedMatchId) {
        this.receiverId = receiverId;
        this.content = content;
        this.messageType = messageType;
        this.relatedMatchId = relatedMatchId;
    }

    public String getReceiverId() { return receiverId; }
    public void setReceiverId(String receiverId) { this.receiverId = receiverId; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getMessageType() { return messageType; }
    public void setMessageType(String messageType) { this.messageType = messageType; }

    public String getRelatedMatchId() { return relatedMatchId; }
    public void setRelatedMatchId(String relatedMatchId) { this.relatedMatchId = relatedMatchId; }
}
