package com.football.matchup.entity;

import java.util.ArrayList;
import java.util.List;

public class TeamSettings {
    private boolean allowAutoJoin = false;
    private boolean requireApproval = true;
    private boolean allowMembersToInvite = false;
    private int maxMembers = 25;
    private int minAge = 16;
    private int maxAge = 50;
    private String welcomeMessage = "";
    private List<String> requiredPositions = new ArrayList<>();
    private boolean enableStatistics = true;
    private boolean publicStatistics = true;
    private String preferredMatchTime = "";
    private List<String> preferredDays = new ArrayList<>();
    
    // Constructors
    public TeamSettings() {
        // Default welcome message
        this.welcomeMessage = "Welcome to the team! We're excited to have you join us.";
        
        // Default preferred days (weekends)
        this.preferredDays.add("Saturday");
        this.preferredDays.add("Sunday");
    }
    
    // Getters and Setters
    public boolean isAllowAutoJoin() {
        return allowAutoJoin;
    }
    
    public void setAllowAutoJoin(boolean allowAutoJoin) {
        this.allowAutoJoin = allowAutoJoin;
    }
    
    public boolean isRequireApproval() {
        return requireApproval;
    }
    
    public void setRequireApproval(boolean requireApproval) {
        this.requireApproval = requireApproval;
    }
    
    public boolean isAllowMembersToInvite() {
        return allowMembersToInvite;
    }
    
    public void setAllowMembersToInvite(boolean allowMembersToInvite) {
        this.allowMembersToInvite = allowMembersToInvite;
    }
    
    public int getMaxMembers() {
        return maxMembers;
    }
    
    public void setMaxMembers(int maxMembers) {
        this.maxMembers = maxMembers;
    }
    
    public int getMinAge() {
        return minAge;
    }
    
    public void setMinAge(int minAge) {
        this.minAge = minAge;
    }
    
    public int getMaxAge() {
        return maxAge;
    }
    
    public void setMaxAge(int maxAge) {
        this.maxAge = maxAge;
    }
    
    public String getWelcomeMessage() {
        return welcomeMessage;
    }
    
    public void setWelcomeMessage(String welcomeMessage) {
        this.welcomeMessage = welcomeMessage;
    }
    
    public List<String> getRequiredPositions() {
        return requiredPositions;
    }
    
    public void setRequiredPositions(List<String> requiredPositions) {
        this.requiredPositions = requiredPositions;
    }
    
    public boolean isEnableStatistics() {
        return enableStatistics;
    }
    
    public void setEnableStatistics(boolean enableStatistics) {
        this.enableStatistics = enableStatistics;
    }
    
    public boolean isPublicStatistics() {
        return publicStatistics;
    }
    
    public void setPublicStatistics(boolean publicStatistics) {
        this.publicStatistics = publicStatistics;
    }
    
    public String getPreferredMatchTime() {
        return preferredMatchTime;
    }
    
    public void setPreferredMatchTime(String preferredMatchTime) {
        this.preferredMatchTime = preferredMatchTime;
    }
    
    public List<String> getPreferredDays() {
        return preferredDays;
    }
    
    public void setPreferredDays(List<String> preferredDays) {
        this.preferredDays = preferredDays;
    }
}