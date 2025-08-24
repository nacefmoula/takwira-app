package com.football.matchup.service;

import com.football.matchup.entity.*;
import com.football.matchup.dto.*;
import com.football.matchup.repository.TeamRepository;
import com.football.matchup.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TeamService {
    
    @Autowired
    private TeamRepository teamRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    // Create a new team
    public TeamResponse createTeam(CreateTeamRequest request, String creatorId) {
        // Check if team name already exists for this creator
        if (teamRepository.existsByNameAndCreatorIdAndActiveTrue(request.getName(), creatorId)) {
            throw new RuntimeException("A team with this name already exists");
        }
        
        // Get creator information
        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new RuntimeException("Creator not found"));
        
        // Create team
        Team team = new Team();
        team.setName(request.getName());
        team.setDescription(request.getDescription());
        team.setType(request.getType());
        team.setVisibility(request.getVisibility());
        team.setLocation(request.getLocation());
        team.setPrimaryColor(request.getPrimaryColor());
        team.setSecondaryColor(request.getSecondaryColor());
        team.setPreferredFormation(request.getPreferredFormation());
        team.setLogoUrl(request.getLogoUrl());
        team.setCreatorId(creatorId);
        
        // Add creator as captain
        TeamMember creatorMember = new TeamMember(
            creatorId, 
            creator.getUsername(), 
            creator.getFullName(), 
            creator.getEmail(), 
            MemberRole.CAPTAIN
        );
        team.addMember(creatorMember);
        
        // Save team
        Team savedTeam = teamRepository.save(team);
        return TeamResponse.fromTeamForUser(savedTeam, creatorId);
    }
    
    // Get user's teams
    public List<TeamResponse> getUserTeams(String userId) {
        List<Team> teams = teamRepository.findByMemberUserId(userId);
        return teams.stream()
                .map(team -> TeamResponse.fromTeamForUser(team, userId))
                .collect(Collectors.toList());
    }
    
    // Get team by ID
    public TeamResponse getTeamById(String teamId, String userId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        return TeamResponse.fromTeamForUser(team, userId);
    }
    
    // Get public teams
    public List<TeamResponse> getPublicTeams(String userId) {
        List<Team> teams = teamRepository.findByVisibilityAndActiveTrue(TeamVisibility.PUBLIC);
        return teams.stream()
                .map(team -> TeamResponse.fromTeamForUser(team, userId))
                .collect(Collectors.toList());
    }
    
    // Search teams
    public List<TeamResponse> searchTeams(String searchTerm, String userId) {
        List<Team> teams = teamRepository.searchPublicTeams(searchTerm);
        return teams.stream()
                .map(team -> TeamResponse.fromTeamForUser(team, userId))
                .collect(Collectors.toList());
    }
    
    // Search teams with limit
    public List<TeamResponse> searchTeams(String searchTerm, String userId, Integer limit) {
        List<Team> teams = teamRepository.searchPublicTeams(searchTerm);
        return teams.stream()
                .limit(limit != null ? limit : 10)
                .map(team -> TeamResponse.fromTeamForUser(team, userId))
                .collect(Collectors.toList());
    }
    
    // Add member to team
    public TeamResponse addMemberToTeam(String teamId, AddMemberRequest request, String requesterId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        
        // Check if requester can manage team
        if (!team.canUserManage(requesterId)) {
            throw new RuntimeException("You don't have permission to add members to this team");
        }
        
        // Find user to add
        User userToAdd = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Check if user is already a member
        if (team.isMember(userToAdd.getId())) {
            throw new RuntimeException("User is already a member of this team");
        }
        
        // Check if team is full
        if (team.getMembers().size() >= team.getSettings().getMaxMembers()) {
            throw new RuntimeException("Team is full");
        }
        
        // Create team member
        TeamMember newMember = new TeamMember(
            userToAdd.getId(),
            userToAdd.getUsername(),
            userToAdd.getFullName(),
            userToAdd.getEmail(),
            request.getRole()
        );
        
        if (request.getPosition() != null) {
            newMember.setPosition(request.getPosition());
        }
        if (request.getJerseyNumber() != null) {
            // Check if jersey number is already taken
            boolean jerseyTaken = team.getMembers().stream()
                    .anyMatch(member -> request.getJerseyNumber().equals(member.getJerseyNumber()));
            
            if (jerseyTaken) {
                throw new RuntimeException("Jersey number " + request.getJerseyNumber() + " is already taken");
            }
            newMember.setJerseyNumber(request.getJerseyNumber());
        }
        
        team.addMember(newMember);
        Team savedTeam = teamRepository.save(team);
        return TeamResponse.fromTeamForUser(savedTeam, requesterId);
    }
    
    // Remove member from team
    public TeamResponse removeMemberFromTeam(String teamId, String userIdToRemove, String requesterId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        
        // Check permissions
        if (!team.canUserManage(requesterId) && !userIdToRemove.equals(requesterId)) {
            throw new RuntimeException("You don't have permission to remove this member");
        }
        
        // Can't remove the creator/owner
        if (userIdToRemove.equals(team.getCreatorId())) {
            throw new RuntimeException("Cannot remove the team creator");
        }
        
        // Remove member
        team.removeMember(userIdToRemove);
        Team savedTeam = teamRepository.save(team);
        return TeamResponse.fromTeamForUser(savedTeam, requesterId);
    }
    
    // Update team information
    public TeamResponse updateTeam(String teamId, CreateTeamRequest request, String requesterId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        
        // Check permissions
        if (!team.canUserManage(requesterId)) {
            throw new RuntimeException("You don't have permission to update this team");
        }
        
        // Update team information
        if (request.getName() != null && !request.getName().equals(team.getName())) {
            // Check if new name already exists for this creator
            if (teamRepository.existsByNameAndCreatorIdAndActiveTrue(request.getName(), team.getCreatorId())) {
                throw new RuntimeException("A team with this name already exists");
            }
            team.setName(request.getName());
        }
        
        if (request.getDescription() != null) {
            team.setDescription(request.getDescription());
        }
        if (request.getType() != null) {
            team.setType(request.getType());
        }
        if (request.getVisibility() != null) {
            team.setVisibility(request.getVisibility());
        }
        if (request.getLocation() != null) {
            team.setLocation(request.getLocation());
        }
        if (request.getPrimaryColor() != null) {
            team.setPrimaryColor(request.getPrimaryColor());
        }
        if (request.getSecondaryColor() != null) {
            team.setSecondaryColor(request.getSecondaryColor());
        }
        if (request.getPreferredFormation() != null) {
            team.setPreferredFormation(request.getPreferredFormation());
        }
        if (request.getLogoUrl() != null) {
            team.setLogoUrl(request.getLogoUrl());
        }
        
        Team savedTeam = teamRepository.save(team);
        return TeamResponse.fromTeamForUser(savedTeam, requesterId);
    }
    
    // Update member role
    public TeamResponse updateMemberRole(String teamId, String userId, MemberRole newRole, String requesterId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        
        // Check permissions
        if (!team.canUserManage(requesterId)) {
            throw new RuntimeException("You don't have permission to update member roles");
        }
        
        // Can't change creator's role
        if (userId.equals(team.getCreatorId())) {
            throw new RuntimeException("Cannot change the team creator's role");
        }
        
        team.updateMemberRole(userId, newRole);
        Team savedTeam = teamRepository.save(team);
        return TeamResponse.fromTeamForUser(savedTeam, requesterId);
    }
    
    // Delete team
    public void deleteTeam(String teamId, String requesterId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        
        // Only creator can delete the team
        if (!team.getCreatorId().equals(requesterId)) {
            throw new RuntimeException("Only the team creator can delete the team");
        }
        
        // Soft delete by setting active to false
        team.setActive(false);
        teamRepository.save(team);
    }
    
    // Join team (for public teams)
    public TeamResponse joinTeam(String teamId, String userId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        
        // Check if team allows auto-join
        if (!team.getSettings().isAllowAutoJoin() && team.getVisibility() != TeamVisibility.PUBLIC) {
            throw new RuntimeException("This team requires invitation to join");
        }
        
        // Check if user is already a member
        if (team.isMember(userId)) {
            throw new RuntimeException("You are already a member of this team");
        }
        
        // Check if team is full
        if (team.getMembers().size() >= team.getSettings().getMaxMembers()) {
            throw new RuntimeException("Team is full");
        }
        
        // Get user information
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Create team member
        TeamMember newMember = new TeamMember(
            userId,
            user.getUsername(),
            user.getFullName(),
            user.getEmail(),
            MemberRole.PLAYER
        );
        
        team.addMember(newMember);
        Team savedTeam = teamRepository.save(team);
        return TeamResponse.fromTeamForUser(savedTeam, userId);
    }
    
    // Leave team
    public void leaveTeam(String teamId, String userId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new RuntimeException("Team not found"));
        
        // Creator cannot leave their own team
        if (team.getCreatorId().equals(userId)) {
            throw new RuntimeException("Team creator cannot leave the team. Delete the team instead.");
        }
        
        // Check if user is a member
        if (!team.isMember(userId)) {
            throw new RuntimeException("You are not a member of this team");
        }
        
        team.removeMember(userId);
        teamRepository.save(team);
    }
    
    // Get teams with available spots
    public List<TeamResponse> getTeamsWithAvailableSpots(String userId) {
        List<Team> teams = teamRepository.findPublicTeamsWithAvailableSpots();
        return teams.stream()
                .map(team -> TeamResponse.fromTeamForUser(team, userId))
                .collect(Collectors.toList());
    }
    
    // Get teams by type
    public List<TeamResponse> getTeamsByType(TeamType type, String userId) {
        List<Team> teams = teamRepository.findByTypeAndVisibilityAndActiveTrue(type, TeamVisibility.PUBLIC);
        return teams.stream()
                .map(team -> TeamResponse.fromTeamForUser(team, userId))
                .collect(Collectors.toList());
    }
    
    // Get teams by location
    public List<TeamResponse> getTeamsByLocation(String location, String userId) {
        List<Team> teams = teamRepository.findByLocationContainingIgnoreCaseAndPublic(location);
        return teams.stream()
                .map(team -> TeamResponse.fromTeamForUser(team, userId))
                .collect(Collectors.toList());
    }
}