package com.football.matchup.controller;

import com.football.matchup.dto.*;
import com.football.matchup.entity.MemberRole;
import com.football.matchup.entity.TeamType;
import com.football.matchup.service.TeamService;
import com.football.matchup.security.JwtUtils;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/teams")
@CrossOrigin(origins = "*")
public class TeamController {
    
    @Autowired
    private TeamService teamService;
    
    @Autowired
    private JwtUtils jwtUtil;
    
    // Helper method to extract user ID from token
    private String getCurrentUserId(HttpServletRequest request) {
        String token = request.getHeader("Authorization");
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
            String userId = jwtUtil.extractUserId(token);
            if (userId == null) {
                throw new RuntimeException("Invalid token");
            }
            return userId;
        }
        throw new RuntimeException("Authentication required");
    }
    
    // Helper method to extract user ID from token (optional)
    private String getCurrentUserIdOptional(HttpServletRequest request) {
        try {
            return getCurrentUserId(request);
        } catch (Exception e) {
            return null; // Return null if not authenticated
        }
    }
    
    // Create a new team
    @PostMapping
    public ResponseEntity<TeamResponse> createTeam(
            @Valid @RequestBody CreateTeamRequest request,
            HttpServletRequest httpRequest) {
        try {
            String userId = getCurrentUserId(httpRequest);
            TeamResponse team = teamService.createTeam(request, userId);
            return ResponseEntity.ok(team);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Get current user's teams
    @GetMapping("/my-teams")
    public ResponseEntity<List<TeamResponse>> getMyTeams(HttpServletRequest request) {
        try {
            String userId = getCurrentUserId(request);
            List<TeamResponse> teams = teamService.getUserTeams(userId);
            return ResponseEntity.ok(teams);
        } catch (RuntimeException e) {
            System.err.println("Authentication error in getMyTeams: " + e.getMessage());
            return ResponseEntity.status(401).body(null);
        } catch (Exception e) {
            System.err.println("Error in getMyTeams: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Get team by ID
    @GetMapping("/{teamId}")
    public ResponseEntity<TeamResponse> getTeamById(
            @PathVariable String teamId,
            HttpServletRequest request) {
        try {
            String userId = getCurrentUserId(request);
            TeamResponse team = teamService.getTeamById(teamId, userId);
            return ResponseEntity.ok(team);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // Get all public teams
    @GetMapping("/public")
    public ResponseEntity<List<TeamResponse>> getPublicTeams(HttpServletRequest request) {
        try {
            String userId = getCurrentUserId(request);
            List<TeamResponse> teams = teamService.getPublicTeams(userId);
            return ResponseEntity.ok(teams);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Search teams
    @GetMapping("/search")
    public ResponseEntity<List<TeamResponse>> searchTeams(
            @RequestParam(required = false, defaultValue = "") String query,
            @RequestParam(required = false, defaultValue = "5") Integer limit,
            HttpServletRequest request) {
        try {
            String userId = getCurrentUserIdOptional(request); // Allow null for public search
            List<TeamResponse> teams = teamService.searchTeams(query, userId, limit);
            return ResponseEntity.ok(teams);
        } catch (Exception e) {
            System.err.println("Error in search teams: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Get teams with available spots
    @GetMapping("/available")
    public ResponseEntity<List<TeamResponse>> getTeamsWithAvailableSpots(HttpServletRequest request) {
        try {
            String userId = getCurrentUserId(request);
            List<TeamResponse> teams = teamService.getTeamsWithAvailableSpots(userId);
            return ResponseEntity.ok(teams);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Get teams by type
    @GetMapping("/by-type/{type}")
    public ResponseEntity<List<TeamResponse>> getTeamsByType(
            @PathVariable TeamType type,
            HttpServletRequest request) {
        try {
            String userId = getCurrentUserId(request);
            List<TeamResponse> teams = teamService.getTeamsByType(type, userId);
            return ResponseEntity.ok(teams);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Get teams by location
    @GetMapping("/by-location")
    public ResponseEntity<List<TeamResponse>> getTeamsByLocation(
            @RequestParam String location,
            HttpServletRequest request) {
        try {
            String userId = getCurrentUserId(request);
            List<TeamResponse> teams = teamService.getTeamsByLocation(location, userId);
            return ResponseEntity.ok(teams);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Update team
    @PutMapping("/{teamId}")
    public ResponseEntity<TeamResponse> updateTeam(
            @PathVariable String teamId,
            @Valid @RequestBody CreateTeamRequest request,
            HttpServletRequest httpRequest) {
        try {
            String userId = getCurrentUserId(httpRequest);
            TeamResponse team = teamService.updateTeam(teamId, request, userId);
            return ResponseEntity.ok(team);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Delete team
    @DeleteMapping("/{teamId}")
    public ResponseEntity<Map<String, String>> deleteTeam(
            @PathVariable String teamId,
            HttpServletRequest request) {
        try {
            String userId = getCurrentUserId(request);
            teamService.deleteTeam(teamId, userId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Team deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    // Add member to team
    @PostMapping("/{teamId}/members")
    public ResponseEntity<TeamResponse> addMember(
            @PathVariable String teamId,
            @Valid @RequestBody AddMemberRequest request,
            HttpServletRequest httpRequest) {
        try {
            String userId = getCurrentUserId(httpRequest);
            TeamResponse team = teamService.addMemberToTeam(teamId, request, userId);
            return ResponseEntity.ok(team);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Remove member from team
    @DeleteMapping("/{teamId}/members/{userId}")
    public ResponseEntity<TeamResponse> removeMember(
            @PathVariable String teamId,
            @PathVariable String userId,
            HttpServletRequest request) {
        try {
            String requesterId = getCurrentUserId(request);
            TeamResponse team = teamService.removeMemberFromTeam(teamId, userId, requesterId);
            return ResponseEntity.ok(team);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Update member role
    @PutMapping("/{teamId}/members/{userId}/role")
    public ResponseEntity<TeamResponse> updateMemberRole(
            @PathVariable String teamId,
            @PathVariable String userId,
            @RequestBody Map<String, String> payload,
            HttpServletRequest request) {
        try {
            String requesterId = getCurrentUserId(request);
            MemberRole newRole = MemberRole.valueOf(payload.get("role"));
            TeamResponse team = teamService.updateMemberRole(teamId, userId, newRole, requesterId);
            return ResponseEntity.ok(team);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Join team
    @PostMapping("/{teamId}/join")
    public ResponseEntity<TeamResponse> joinTeam(
            @PathVariable String teamId,
            HttpServletRequest request) {
        try {
            String userId = getCurrentUserId(request);
            TeamResponse team = teamService.joinTeam(teamId, userId);
            return ResponseEntity.ok(team);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }
    
    // Leave team
    @PostMapping("/{teamId}/leave")
    public ResponseEntity<Map<String, String>> leaveTeam(
            @PathVariable String teamId,
            HttpServletRequest request) {
        try {
            String userId = getCurrentUserId(request);
            teamService.leaveTeam(teamId, userId);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Left team successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
    
    // Get available team types
    @GetMapping("/types")
    public ResponseEntity<TeamType[]> getTeamTypes() {
        return ResponseEntity.ok(TeamType.values());
    }
    
    // Get available member roles
    @GetMapping("/roles")
    public ResponseEntity<MemberRole[]> getMemberRoles() {
        return ResponseEntity.ok(MemberRole.values());
    }
}