package com.football.matchup.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Document(collection = "match_groups")
public class MatchGroup {
    @Id
    private String id;

    @NotBlank
    @Size(max = 100)
    private String name;

    @Size(max = 500)
    private String description;

    @NotBlank
    @Size(max = 200)
    private String location;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Store creator ID instead of full object
    private String creatorId;
    
    // Store creator info for quick display (denormalized)
    private String creatorName;
    private String creatorEmail;

    // Store match IDs instead of full objects
    private Set<String> matchIds = new HashSet<>();

    // Store member IDs instead of full objects
    private Set<String> memberIds = new HashSet<>();

    public MatchGroup() {}

    public MatchGroup(String name, String description, String location, String creatorId, 
                      String creatorName, String creatorEmail) {
        this.name = name;
        this.description = description;
        this.location = location;
        this.creatorId = creatorId;
        this.creatorName = creatorName;
        this.creatorEmail = creatorEmail;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public void updateTimestamp() {
        this.updatedAt = LocalDateTime.now();
    }

    public boolean addMember(String userId) {
        boolean added = memberIds.add(userId);
        if (added) {
            updateTimestamp();
        }
        return added;
    }

    public boolean removeMember(String userId) {
        boolean removed = memberIds.remove(userId);
        if (removed) {
            updateTimestamp();
        }
        return removed;
    }

    public boolean addMatch(String matchId) {
        boolean added = matchIds.add(matchId);
        if (added) {
            updateTimestamp();
        }
        return added;
    }

    public boolean removeMatch(String matchId) {
        boolean removed = matchIds.remove(matchId);
        if (removed) {
            updateTimestamp();
        }
        return removed;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public String getCreatorId() { return creatorId; }
    public void setCreatorId(String creatorId) { this.creatorId = creatorId; }

    public String getCreatorName() { return creatorName; }
    public void setCreatorName(String creatorName) { this.creatorName = creatorName; }

    public String getCreatorEmail() { return creatorEmail; }
    public void setCreatorEmail(String creatorEmail) { this.creatorEmail = creatorEmail; }

    public Set<String> getMatchIds() { return matchIds; }
    public void setMatchIds(Set<String> matchIds) { this.matchIds = matchIds; }

    public Set<String> getMemberIds() { return memberIds; }
    public void setMemberIds(Set<String> memberIds) { this.memberIds = memberIds; }
}
