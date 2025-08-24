package com.football.matchup.entity;

import java.time.LocalDateTime;

public class TeamMember {
    private String userId;
    private String username;
    private String fullName;
    private String email;
    private MemberRole role;
    private String position;
    private Integer jerseyNumber;
    private String profilePictureUrl;
    private boolean active;
    private LocalDateTime joinedAt;
    private LocalDateTime lastActive;
    
    // Player statistics
    private int matchesPlayed = 0;
    private int goals = 0;
    private int assists = 0;
    private int yellowCards = 0;
    private int redCards = 0;
    
    // Constructors
    public TeamMember() {
        this.joinedAt = LocalDateTime.now();
        this.lastActive = LocalDateTime.now();
        this.active = true;
    }
    
    public TeamMember(String userId, String username, String fullName, String email, MemberRole role) {
        this();
        this.userId = userId;
        this.username = username;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
    }
    
    // Getters and Setters
    public String getUserId() {
        return userId;
    }
    
    public void setUserId(String userId) {
        this.userId = userId;
    }
    
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
    }
    
    public String getFullName() {
        return fullName;
    }
    
    public void setFullName(String fullName) {
        this.fullName = fullName;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public MemberRole getRole() {
        return role;
    }
    
    public void setRole(MemberRole role) {
        this.role = role;
    }
    
    public String getPosition() {
        return position;
    }
    
    public void setPosition(String position) {
        this.position = position;
    }
    
    public Integer getJerseyNumber() {
        return jerseyNumber;
    }
    
    public void setJerseyNumber(Integer jerseyNumber) {
        this.jerseyNumber = jerseyNumber;
    }
    
    public String getProfilePictureUrl() {
        return profilePictureUrl;
    }
    
    public void setProfilePictureUrl(String profilePictureUrl) {
        this.profilePictureUrl = profilePictureUrl;
    }
    
    public boolean isActive() {
        return active;
    }
    
    public void setActive(boolean active) {
        this.active = active;
    }
    
    public LocalDateTime getJoinedAt() {
        return joinedAt;
    }
    
    public void setJoinedAt(LocalDateTime joinedAt) {
        this.joinedAt = joinedAt;
    }
    
    public LocalDateTime getLastActive() {
        return lastActive;
    }
    
    public void setLastActive(LocalDateTime lastActive) {
        this.lastActive = lastActive;
    }
    
    public int getMatchesPlayed() {
        return matchesPlayed;
    }
    
    public void setMatchesPlayed(int matchesPlayed) {
        this.matchesPlayed = matchesPlayed;
    }
    
    public int getGoals() {
        return goals;
    }
    
    public void setGoals(int goals) {
        this.goals = goals;
    }
    
    public int getAssists() {
        return assists;
    }
    
    public void setAssists(int assists) {
        this.assists = assists;
    }
    
    public int getYellowCards() {
        return yellowCards;
    }
    
    public void setYellowCards(int yellowCards) {
        this.yellowCards = yellowCards;
    }
    
    public int getRedCards() {
        return redCards;
    }
    
    public void setRedCards(int redCards) {
        this.redCards = redCards;
    }
    
    // Helper methods
    public void updateLastActive() {
        this.lastActive = LocalDateTime.now();
    }
    
    public void incrementMatchesPlayed() {
        this.matchesPlayed++;
    }
    
    public void incrementGoals() {
        this.goals++;
    }
    
    public void incrementAssists() {
        this.assists++;
    }
    
    public void incrementYellowCards() {
        this.yellowCards++;
    }
    
    public void incrementRedCards() {
        this.redCards++;
    }
}