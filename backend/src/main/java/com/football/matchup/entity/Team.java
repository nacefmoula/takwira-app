package com.football.matchup.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "teams")
public class Team {
    @Id
    private String id;
    
    @Indexed
    private String name;
    
    private String description;
    private TeamType type;
    private TeamVisibility visibility;
    private String location;
    private String primaryColor;
    private String secondaryColor;
    private String preferredFormation;
    private String logoUrl;
    
    @Indexed
    private String creatorId;
    
    private List<TeamMember> members = new ArrayList<>();
    private TeamSettings settings;
    private TeamStatistics statistics;
    
    private boolean active = true;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Constructors
    public Team() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.settings = new TeamSettings();
        this.statistics = new TeamStatistics();
    }
    
    public Team(String name, String description, TeamType type, TeamVisibility visibility, 
                String location, String creatorId) {
        this();
        this.name = name;
        this.description = description;
        this.type = type;
        this.visibility = visibility;
        this.location = location;
        this.creatorId = creatorId;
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
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
        this.updatedAt = LocalDateTime.now();
    }
    
    public TeamType getType() {
        return type;
    }
    
    public void setType(TeamType type) {
        this.type = type;
        this.updatedAt = LocalDateTime.now();
    }
    
    public TeamVisibility getVisibility() {
        return visibility;
    }
    
    public void setVisibility(TeamVisibility visibility) {
        this.visibility = visibility;
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getLocation() {
        return location;
    }
    
    public void setLocation(String location) {
        this.location = location;
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getPrimaryColor() {
        return primaryColor;
    }
    
    public void setPrimaryColor(String primaryColor) {
        this.primaryColor = primaryColor;
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getSecondaryColor() {
        return secondaryColor;
    }
    
    public void setSecondaryColor(String secondaryColor) {
        this.secondaryColor = secondaryColor;
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getPreferredFormation() {
        return preferredFormation;
    }
    
    public void setPreferredFormation(String preferredFormation) {
        this.preferredFormation = preferredFormation;
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getLogoUrl() {
        return logoUrl;
    }
    
    public void setLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
        this.updatedAt = LocalDateTime.now();
    }
    
    public String getCreatorId() {
        return creatorId;
    }
    
    public void setCreatorId(String creatorId) {
        this.creatorId = creatorId;
    }
    
    public List<TeamMember> getMembers() {
        return members;
    }
    
    public void setMembers(List<TeamMember> members) {
        this.members = members;
        this.updatedAt = LocalDateTime.now();
    }
    
    public TeamSettings getSettings() {
        return settings;
    }
    
    public void setSettings(TeamSettings settings) {
        this.settings = settings;
        this.updatedAt = LocalDateTime.now();
    }
    
    public TeamStatistics getStatistics() {
        return statistics;
    }
    
    public void setStatistics(TeamStatistics statistics) {
        this.statistics = statistics;
        this.updatedAt = LocalDateTime.now();
    }
    
    public boolean isActive() {
        return active;
    }
    
    public void setActive(boolean active) {
        this.active = active;
        this.updatedAt = LocalDateTime.now();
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
    
    // Helper methods
    public TeamMember getMemberByUserId(String userId) {
        return members.stream()
                .filter(member -> member.getUserId().equals(userId))
                .findFirst()
                .orElse(null);
    }
    
    public boolean isMember(String userId) {
        return getMemberByUserId(userId) != null;
    }
    
    public boolean isCaptain(String userId) {
        TeamMember member = getMemberByUserId(userId);
        return member != null && member.getRole() == MemberRole.CAPTAIN;
    }
    
    public boolean canUserManage(String userId) {
        if (creatorId == null || userId == null) return false;
        return creatorId.equals(userId) || isCaptain(userId);
    }
    
    public int getMemberCount() {
        return members.size();
    }
    
    public void addMember(TeamMember member) {
        if (!isMember(member.getUserId())) {
            members.add(member);
            this.updatedAt = LocalDateTime.now();
        }
    }
    
    public void removeMember(String userId) {
        members.removeIf(member -> member.getUserId().equals(userId));
        this.updatedAt = LocalDateTime.now();
    }
    
    public void updateMemberRole(String userId, MemberRole newRole) {
        TeamMember member = getMemberByUserId(userId);
        if (member != null) {
            member.setRole(newRole);
            this.updatedAt = LocalDateTime.now();
        }
    }
}