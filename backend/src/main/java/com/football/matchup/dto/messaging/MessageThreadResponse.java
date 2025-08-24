package com.football.matchup.dto.messaging;

import java.util.List;

public class MessageThreadResponse {
    private String conversationId;
    private List<MessageResponse> messages;
    private Boolean hasMoreMessages;
    private Integer totalCount;

    public MessageThreadResponse() {}

    public MessageThreadResponse(String conversationId, List<MessageResponse> messages, 
                                Boolean hasMoreMessages, Integer totalCount) {
        this.conversationId = conversationId;
        this.messages = messages;
        this.hasMoreMessages = hasMoreMessages;
        this.totalCount = totalCount;
    }

    // Getters and setters
    public String getConversationId() { return conversationId; }
    public void setConversationId(String conversationId) { this.conversationId = conversationId; }

    public List<MessageResponse> getMessages() { return messages; }
    public void setMessages(List<MessageResponse> messages) { this.messages = messages; }

    public Boolean getHasMoreMessages() { return hasMoreMessages; }
    public void setHasMoreMessages(Boolean hasMoreMessages) { this.hasMoreMessages = hasMoreMessages; }

    public Integer getTotalCount() { return totalCount; }
    public void setTotalCount(Integer totalCount) { this.totalCount = totalCount; }
}
