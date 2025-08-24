package com.football.matchup.dto;

import com.football.matchup.entity.TeamType;
import com.football.matchup.entity.TeamVisibility;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class CreateTeamRequest {
    @NotBlank(message = "Team name is required")
    @Size(min = 3, max = 50, message = "Team name must be between 3 and 50 characters")
    private String name;
    
    @Size(max = 500, message = "Description cannot exceed 500 characters")
    private String description;
    
    @NotNull(message = "Team type is required")
    private TeamType type;
    
    @NotNull(message = "Team visibility is required")
    private TeamVisibility visibility;
    
    @Size(max = 100, message = "Location cannot exceed 100 characters")
    private String location;
    
    private String primaryColor = "#00B04F";
    private String secondaryColor = "#ffffff";
    private String preferredFormation;
    private String logoUrl;
    
    // Constructors
    public CreateTeamRequest() {}
    
    public CreateTeamRequest(String name, String description, TeamType type, 
                           TeamVisibility visibility, String location) {
        this.name = name;
        this.description = description;
        this.type = type;
        this.visibility = visibility;
        this.location = location;
    }
    
    // Getters and Setters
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
}
