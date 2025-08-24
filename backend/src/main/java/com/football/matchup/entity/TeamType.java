package com.football.matchup.entity;

public enum TeamType {
    CASUAL("Casual"),
    COMPETITIVE("Competitive"),
    PROFESSIONAL("Professional"),
    YOUTH("Youth"),
    VETERANS("Veterans"),
    CORPORATE("Corporate"),
    COMMUNITY("Community"),
    ACADEMY("Academy"),
    AMATEUR("Amateur");
    
    private final String displayName;
    
    TeamType(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
}