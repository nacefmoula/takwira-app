package com.football.matchup.dto;

import com.football.matchup.entity.Team;
import com.football.matchup.entity.TeamType;
import com.football.matchup.entity.TeamVisibility;
import com.football.matchup.entity.TeamMember;
import com.football.matchup.entity.TeamStatistics;
import com.football.matchup.entity.MemberRole;

import java.time.LocalDateTime;
import java.util.List;

public class TeamResponse {
    private String id;
    private String name;
    private String description;
    private TeamType type;
    private TeamVisibility visibility;
    private String location;
    private String primaryColor;
    private String secondaryColor;
    private String preferredFormation;
    private String logoUrl;
    private String creatorId;
    private List<TeamMemberResponse> members;
    private TeamStatistics statistics;
    private boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // User-specific fields
    private MemberRole userRole;
    private boolean isUserMember;
    private boolean canUserManage;
    private int memberCount;
    
    // Constructors
    public TeamResponse() {}
    
    public TeamResponse(Team team, String userId) {
        this.id = team.getId();
        this.name = team.getName();
        this.description = team.getDescription();
        this.type = team.getType();
        this.visibility = team.getVisibility();
        this.location = team.getLocation();
        this.primaryColor = team.getPrimaryColor();
        this.secondaryColor = team.getSecondaryColor();
        this.preferredFormation = team.getPreferredFormation();
        this.logoUrl = team.getLogoUrl();
        this.creatorId = team.getCreatorId();
        this.statistics = team.getStatistics();
        this.active = team.isActive();
        this.createdAt = team.getCreatedAt();
        this.updatedAt = team.getUpdatedAt();
        this.memberCount = team.getMemberCount();
        
        // Set user-specific information
        if (userId != null) {
            TeamMember userMember = team.getMemberByUserId(userId);
            this.isUserMember = userMember != null;
            this.userRole = userMember != null ? userMember.getRole() : null;
            this.canUserManage = team.canUserManage(userId);
        }
        
        // Convert members to DTOs
        this.members = team.getMembers().stream()
                .map(TeamMemberResponse::new)
                .toList();
    }
    
    // Static factory methods
    public static TeamResponse fromTeam(Team team) {
        return new TeamResponse(team, null);
    }
    
    public static TeamResponse fromTeamForUser(Team team, String userId) {
        return new TeamResponse(team, userId);
    }
    
    // Getters and Setters
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public TeamType getType() {
        return type;
    }
    
    public void setType(TeamType type) {
        this.type = type;
    }
    
    public TeamVisibility getVisibility() {
        return visibility;
    }
    
    public void setVisibility(TeamVisibility visibility) {
        this.visibility = visibility;
    }
    
    public String getLocation() {
        return location;
    }
    
    public void setLocation(String location) {
        this.location = location;
    }
    
    public String getPrimaryColor() {
        return primaryColor;
    }
    
    public void setPrimaryColor(String primaryColor) {
        this.primaryColor = primaryColor;
    }
    
    public String getSecondaryColor() {
        return secondaryColor;
    }
    
    public void setSecondaryColor(String secondaryColor) {
        this.secondaryColor = secondaryColor;
    }
    
    public String getPreferredFormation() {
        return preferredFormation;
    }
    
    public void setPreferredFormation(String preferredFormation) {
        this.preferredFormation = preferredFormation;
    }
    
    public String getLogoUrl() {
        return logoUrl;
    }
    
    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }
    
    public String getCreatorId() {
        return creatorId;
    }
    
    public void setCreatorId(String creatorId) {
        this.creatorId = creatorId;
    }
    
    public List<TeamMemberResponse> getMembers() {
        return members;
    }
    
    public void setMembers(List<TeamMemberResponse> members) {
        this.members = members;
    }
    
    public TeamStatistics getStatistics() {
        return statistics;
    }
    
    public void setStatistics(TeamStatistics statistics) {
        this.statistics = statistics;
    }
    
    public boolean isActive() {
        return active;
    }
    
    public void setActive(boolean active) {
        this.active = active;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public MemberRole getUserRole() {
        return userRole;
    }
    
    public void setUserRole(MemberRole userRole) {
        this.userRole = userRole;
    }
    
    public boolean isUserMember() {
        return isUserMember;
    }
    
    public void setUserMember(boolean userMember) {
        isUserMember = userMember;
    }
    
    public boolean isCanUserManage() {
        return canUserManage;
    }
    
    public void setCanUserManage(boolean canUserManage) {
        this.canUserManage = canUserManage;
    }
    
    public int getMemberCount() {
        return memberCount;
    }
    
    public void setMemberCount(int memberCount) {
        this.memberCount = memberCount;
    }
}