package com.football.matchup.dto;

import com.football.matchup.entity.MemberRole;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;

public class AddMemberRequest {
    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 30, message = "Username must be between 3 and 30 characters")
    private String username;
    
    @NotNull(message = "Member role is required")
    private MemberRole role = MemberRole.PLAYER;
    
    @Size(max = 30, message = "Position cannot exceed 30 characters")
    private String position;
    
    @Min(value = 1, message = "Jersey number must be between 1 and 99")
    @Max(value = 99, message = "Jersey number must be between 1 and 99")
    private Integer jerseyNumber;
    
    // Constructors
    public AddMemberRequest() {}
    
    public AddMemberRequest(String username, MemberRole role) {
        this.username = username;
        this.role = role;
    }
    
    public AddMemberRequest(String username, MemberRole role, String position, Integer jerseyNumber) {
        this.username = username;
        this.role = role;
        this.position = position;
        this.jerseyNumber = jerseyNumber;
    }
    
    // Getters and Setters
    public String getUsername() {
        return username;
    }
    
    public void setUsername(String username) {
        this.username = username;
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
}
