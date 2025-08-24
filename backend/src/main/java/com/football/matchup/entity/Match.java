package com.football.matchup.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Document(collection = "matches")
public class Match {
    @Id
    private String id;

    @NotBlank
    @Size(max = 100)
    private String title;

    @Size(max = 500)
    private String description;

    @NotBlank
    @Size(max = 200)
    private String location;

    @NotNull
    private LocalDateTime matchDate;

    @NotNull
    private Integer maxParticipants;

    private Integer currentParticipants = 0;

    private MatchStatus status = MatchStatus.OPEN;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Store organizer ID instead of full object to avoid circular references
    private String organizerId;
    
    // Store participant IDs for better performance
    private Set<String> participantIds = new HashSet<>();


    // Store group ID instead of full object
    private String groupId;

    // Store team IDs for team-vs-team matches
    private String team1Id;
    private String team2Id;

    // Embedded organizer info for quick display (denormalized)
    private String organizerName;
    private String organizerEmail;

    public Match() {}

    public Match(String title, String description, String location, LocalDateTime matchDate, 
                 Integer maxParticipants, String organizerId, String organizerName, String organizerEmail) {
        this.title = title;
        this.description = description;
        this.location = location;
        this.matchDate = matchDate;
        this.maxParticipants = maxParticipants;
        this.organizerId = organizerId;
        this.organizerName = organizerName;
        this.organizerEmail = organizerEmail;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public void updateTimestamp() {
        this.updatedAt = LocalDateTime.now();
    }

    public boolean addParticipant(String userId) {
        if (currentParticipants < maxParticipants && status == MatchStatus.OPEN) {
            boolean added = participantIds.add(userId);
            if (added) {
                currentParticipants = participantIds.size();
                updateTimestamp();
                if (currentParticipants >= maxParticipants) {
                    status = MatchStatus.FULL;
                }
            }
            return added;
        }
        return false;
    }

    public boolean removeParticipant(String userId) {
        boolean removed = participantIds.remove(userId);
        if (removed) {
            currentParticipants = participantIds.size();
            updateTimestamp();
            if (status == MatchStatus.FULL && currentParticipants < maxParticipants) {
                status = MatchStatus.OPEN;
            }
        }
        return removed;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public LocalDateTime getMatchDate() { return matchDate; }
    public void setMatchDate(LocalDateTime matchDate) { this.matchDate = matchDate; }

    public Integer getMaxParticipants() { return maxParticipants; }
    public void setMaxParticipants(Integer maxParticipants) { this.maxParticipants = maxParticipants; }

    public Integer getCurrentParticipants() { return currentParticipants; }
    public void setCurrentParticipants(Integer currentParticipants) { this.currentParticipants = currentParticipants; }

    public MatchStatus getStatus() { return status; }
    public void setStatus(MatchStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public String getOrganizerId() { return organizerId; }
    public void setOrganizerId(String organizerId) { this.organizerId = organizerId; }

    public String getOrganizerName() { return organizerName; }
    public void setOrganizerName(String organizerName) { this.organizerName = organizerName; }

    public String getOrganizerEmail() { return organizerEmail; }
    public void setOrganizerEmail(String organizerEmail) { this.organizerEmail = organizerEmail; }

    public Set<String> getParticipantIds() { return participantIds; }
    public void setParticipantIds(Set<String> participantIds) { 
        this.participantIds = participantIds;
        this.currentParticipants = participantIds.size();
    }

    public String getGroupId() { return groupId; }
    public void setGroupId(String groupId) { this.groupId = groupId; }

    public String getTeam1Id() { return team1Id; }
    public void setTeam1Id(String team1Id) { this.team1Id = team1Id; }

    public String getTeam2Id() { return team2Id; }
    public void setTeam2Id(String team2Id) { this.team2Id = team2Id; }
}
