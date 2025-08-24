package com.football.matchup.entity;

public enum TeamVisibility {
    PUBLIC("Public"),
    PRIVATE("Private"),
    INVITE_ONLY("Invite Only");
    
    private final String displayName;
    
    TeamVisibility(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
}