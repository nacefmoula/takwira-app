package com.football.matchup.entity;

public enum MemberRole {
    CAPTAIN("Captain"),
    VICE_CAPTAIN("Vice Captain"),
    PLAYER("Player"),
    COACH("Coach"),
    MANAGER("Manager");
    
    private final String displayName;
    
    MemberRole(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
}
