package com.football.matchup.controller;

import com.football.matchup.dto.MatchRequest;
import com.football.matchup.dto.GenericMessageResponse;
import com.football.matchup.entity.Match;
import com.football.matchup.security.UserPrincipal;
import com.football.matchup.service.MatchService;
import com.football.matchup.service.MatchCleanupService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;

@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:4201"}, maxAge = 3600)
@RestController
@RequestMapping("/api/matches")
public class MatchController {

    @Autowired
    private MatchService matchService;

    @Autowired
    private MatchCleanupService matchCleanupService;

    @GetMapping("/available")
    public ResponseEntity<List<Match>> getAvailableMatches() {
        List<Match> matches = matchService.getAvailableMatches();
        return ResponseEntity.ok(matches);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<Match>> getAllMatches(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Page<Match> matchPage = matchService.getAllMatchesPaged(page, size);
        return ResponseEntity.ok(matchPage.getContent());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Match> getMatchById(@PathVariable String id) {
        return matchService.getMatchById(id)
                .map(match -> ResponseEntity.ok(match))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/my-matches")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<Match>> getMyMatches(@AuthenticationPrincipal UserPrincipal currentUser) {
        List<Match> matches = matchService.getMatchesByParticipant(currentUser.getId());
        return ResponseEntity.ok(matches);
    }

    @GetMapping("/organized")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<Match>> getOrganizedMatches(@AuthenticationPrincipal UserPrincipal currentUser) {
        List<Match> matches = matchService.getMatchesByOrganizer(currentUser.getId());
        return ResponseEntity.ok(matches);
    }

    @GetMapping("/group/{groupId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<Match>> getMatchesByGroup(@PathVariable String groupId) {
        List<Match> matches = matchService.getMatchesByGroup(groupId);
        return ResponseEntity.ok(matches);
    }

    @GetMapping("/date-range")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<Match>> getMatchesByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        List<Match> matches = matchService.getMatchesByDateRange(startDate, endDate);
        return ResponseEntity.ok(matches);
    }

    @PostMapping("/create")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> createMatch(@Valid @RequestBody MatchRequest matchRequest,
                                        @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            Match match = new Match();
            match.setTitle(matchRequest.getTitle());
            match.setDescription(matchRequest.getDescription());
            match.setLocation(matchRequest.getLocation());
            match.setMatchDate(matchRequest.getMatchDate());
            match.setMaxParticipants(matchRequest.getMaxParticipants());
            match.setTeam1Id(matchRequest.getTeam1Id());
            match.setTeam2Id(matchRequest.getTeam2Id());

            Match createdMatch = matchService.createMatch(match, currentUser.getId(), matchRequest.getGroupId());
            return ResponseEntity.ok(createdMatch);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> updateMatch(@PathVariable String id,
                                        @Valid @RequestBody MatchRequest matchRequest,
                                        @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            Match match = new Match();
            match.setTitle(matchRequest.getTitle());
            match.setDescription(matchRequest.getDescription());
            match.setLocation(matchRequest.getLocation());
            match.setMatchDate(matchRequest.getMatchDate());
            match.setMaxParticipants(matchRequest.getMaxParticipants());
            match.setTeam1Id(matchRequest.getTeam1Id());
            match.setTeam2Id(matchRequest.getTeam2Id());

            Match updatedMatch = matchService.updateMatch(id, match, currentUser.getId());
            return ResponseEntity.ok(updatedMatch);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/join")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> joinMatch(@PathVariable String id,
                                      @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            boolean joined = matchService.joinMatch(id, currentUser.getId());
            if (joined) {
                return ResponseEntity.ok(new GenericMessageResponse("Successfully joined the match!"));
            } else {
                return ResponseEntity.badRequest().body(new GenericMessageResponse("Failed to join the match"));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/leave")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> leaveMatch(@PathVariable String id,
                                       @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            System.out.println("DEBUG: Leave match request - matchId: " + id + ", userId: " + currentUser.getId());
            boolean left = matchService.leaveMatch(id, currentUser.getId());
            System.out.println("DEBUG: Leave match result: " + left);
            if (left) {
                return ResponseEntity.ok(new GenericMessageResponse("Successfully left the match!"));
            } else {
                return ResponseEntity.badRequest().body(new GenericMessageResponse("Failed to leave the match"));
            }
        } catch (Exception e) {
            System.err.println("DEBUG: Leave match error: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> cancelMatch(@PathVariable String id,
                                        @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            Match cancelledMatch = matchService.cancelMatch(id, currentUser.getId());
            return ResponseEntity.ok(cancelledMatch);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> deleteMatch(@PathVariable String id,
                                        @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            matchService.deleteMatch(id, currentUser.getId());
            return ResponseEntity.ok(new GenericMessageResponse("Match deleted successfully!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/cleanup")
    @PreAuthorize("hasRole('USER')") // Temporarily allow USER role for testing
    public ResponseEntity<?> performCleanup() {
        try {
            MatchCleanupService.CleanupResult result = matchCleanupService.performManualCleanup();
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }
}
