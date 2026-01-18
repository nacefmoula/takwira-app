package com.football.matchup.service;

import com.football.matchup.entity.Match;
import com.football.matchup.entity.MatchGroup;
import com.football.matchup.entity.MatchStatus;
import com.football.matchup.entity.User;
import com.football.matchup.repository.MatchRepository;
import com.football.matchup.repository.MatchGroupRepository;
import com.football.matchup.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class MatchService {

    @Autowired
    private MatchRepository matchRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MatchGroupRepository matchGroupRepository;

    @Autowired
    private NotificationService notificationService;

    // DEPRECATED: Use getAllMatchesPaged instead for better performance
    @Deprecated
    public List<Match> getAllMatches() {
        // Limit to prevent memory issues - should migrate to paginated version
        Pageable limit = PageRequest.of(0, 1000, Sort.by("matchDate").descending());
        return matchRepository.findAll(limit).getContent();
    }

    // Optimized: Paginated version for better performance
    public Page<Match> getAllMatchesPaged(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("matchDate").descending());
        return matchRepository.findAll(pageable);
    }

    // Get recent matches efficiently
    public List<Match> getRecentMatches(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by("matchDate").descending());
        return matchRepository.findAll(pageable).getContent();
    }

    public List<Match> getAvailableMatches() {
        return matchRepository.findAvailableMatches();
    }

    public Optional<Match> getMatchById(String id) {
        return matchRepository.findById(id);
    }

    public List<Match> getMatchesByOrganizer(String organizerId) {
        return matchRepository.findByOrganizerIdOrderByMatchDateDesc(organizerId);
    }

    public List<Match> getMatchesByParticipant(String userId) {
        return matchRepository.findByParticipantId(userId);
    }

    public List<Match> getMatchesByGroup(String groupId) {
        return matchRepository.findByGroupIdOrderByMatchDateAsc(groupId);
    }

    public List<Match> getMatchesByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return matchRepository.findByMatchDateBetweenOrderByMatchDateAsc(startDate, endDate);
    }

    public Match createMatch(Match match, String organizerId, String groupId) {
        Optional<User> organizerOpt = userRepository.findById(organizerId);
        if (organizerOpt.isEmpty()) {
            throw new RuntimeException("Organizer not found");
        }
        User organizer = organizerOpt.get();
        
        match.setOrganizerId(organizerId);
        match.setOrganizerName(organizer.getUsername());
        match.setOrganizerEmail(organizer.getEmail());
        match.setCreatedAt(LocalDateTime.now());
        match.setUpdatedAt(LocalDateTime.now());

        // Set group ID before first save if provided
        if (groupId != null) {
            Optional<MatchGroup> groupOpt = matchGroupRepository.findById(groupId);
            if (groupOpt.isPresent()) {
                match.setGroupId(groupId);
            }
        }

        // Single save operation
        Match savedMatch = matchRepository.save(match);

        // Update group after match is saved
        if (groupId != null) {
            Optional<MatchGroup> groupOpt = matchGroupRepository.findById(groupId);
            if (groupOpt.isPresent()) {
                MatchGroup group = groupOpt.get();
                group.addMatch(savedMatch.getId());
                matchGroupRepository.save(group);
            }
        }

        return savedMatch;
    }

    public Match updateMatch(String matchId, Match updatedMatch, String userId) {
        Optional<Match> matchOpt = matchRepository.findById(matchId);
        if (matchOpt.isEmpty()) {
            throw new RuntimeException("Match not found");
        }
        Match match = matchOpt.get();

        // Only organizer can update the match
        if (!match.getOrganizerId().equals(userId)) {
            throw new RuntimeException("Only organizer can update the match");
        }

        match.setTitle(updatedMatch.getTitle());
        match.setDescription(updatedMatch.getDescription());
        match.setLocation(updatedMatch.getLocation());
        match.setMatchDate(updatedMatch.getMatchDate());
        match.setMaxParticipants(updatedMatch.getMaxParticipants());
        match.setUpdatedAt(LocalDateTime.now());

        return matchRepository.save(match);
    }

    public boolean joinMatch(String matchId, String userId) {
        Optional<Match> matchOpt = matchRepository.findById(matchId);
        if (matchOpt.isEmpty()) {
            throw new RuntimeException("Match not found");
        }
        Match match = matchOpt.get();

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found");
        }
        User joiningUser = userOpt.get();

        if (match.getStatus() != MatchStatus.OPEN) {
            throw new RuntimeException("Match is not open for joining");
        }

        if (match.getCurrentParticipants() >= match.getMaxParticipants()) {
            throw new RuntimeException("Match is full");
        }

        boolean added = match.addParticipant(userId);
        if (added) {
            // Update match status if full
            if (match.getCurrentParticipants() >= match.getMaxParticipants()) {
                match.setStatus(MatchStatus.FULL);
            }
            matchRepository.save(match);

            // Send real-time notifications
            try {
                // Notify the joining user
                notificationService.sendMatchJoinNotification(userId, match);

                // Notify all other participants about the new join
                for (String participantId : match.getParticipantIds()) {
                    if (!participantId.equals(userId)) {
                        notificationService.sendParticipantJoinNotification(participantId, match, joiningUser);
                    }
                }

                // If match is now full, notify all participants
                if (match.getStatus() == MatchStatus.FULL) {
                    for (String participantId : match.getParticipantIds()) {
                        notificationService.sendMatchFullNotification(participantId, match);
                    }
                }
            } catch (Exception e) {
                // Log notification errors but don't fail the join operation
                System.err.println("Failed to send notifications for match join: " + e.getMessage());
            }
        }

        return added;
    }

    public boolean leaveMatch(String matchId, String userId) {
        System.out.println("DEBUG: MatchService.leaveMatch called - matchId: " + matchId + ", userId: " + userId);
        
        Optional<Match> matchOpt = matchRepository.findById(matchId);
        if (matchOpt.isEmpty()) {
            System.err.println("DEBUG: Match not found - matchId: " + matchId);
            throw new RuntimeException("Match not found");
        }
        Match match = matchOpt.get();
        System.out.println("DEBUG: Match found - title: " + match.getTitle() + ", participants: " + match.getParticipantIds().size());

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            System.err.println("DEBUG: User not found - userId: " + userId);
            throw new RuntimeException("User not found");
        }
        User leavingUser = userOpt.get();
        System.out.println("DEBUG: User found - username: " + leavingUser.getUsername());

        // Check if user is actually in the match
        if (!match.getParticipantIds().contains(userId)) {
            System.err.println("DEBUG: User is not a participant in this match - userId: " + userId + ", participants: " + match.getParticipantIds());
            throw new RuntimeException("User is not a participant in this match");
        }
        System.out.println("DEBUG: User is a participant, proceeding with removal");

        boolean removed = match.removeParticipant(userId);
        System.out.println("DEBUG: removeParticipant result: " + removed);
        
        if (removed) {
            // Update match status if it was full and now has space
            if (match.getStatus() == MatchStatus.FULL) {
                match.setStatus(MatchStatus.OPEN);
                System.out.println("DEBUG: Match status changed from FULL to OPEN");
            }
            
            // Save the match first to ensure the leave operation is persisted
            Match savedMatch = matchRepository.save(match);
            System.out.println("DEBUG: Match saved successfully - new participant count: " + savedMatch.getCurrentParticipants());

            // Send real-time notifications (in background, don't let this fail the leave operation)
            try {
                System.out.println("DEBUG: Sending notifications to remaining participants");
                // Notify all remaining participants about the departure
                for (String participantId : savedMatch.getParticipantIds()) {
                    try {
                        notificationService.sendParticipantLeaveNotification(participantId, savedMatch, leavingUser);
                    } catch (Exception e) {
                        System.err.println("Failed to send leave notification to user " + participantId + ": " + e.getMessage());
                    }
                }

                // If match was reopened, notify about that too
                if (savedMatch.getStatus() == MatchStatus.OPEN && savedMatch.getCurrentParticipants() < savedMatch.getMaxParticipants()) {
                    for (String participantId : savedMatch.getParticipantIds()) {
                        try {
                            notificationService.sendMatchReopenedNotification(participantId, savedMatch);
                        } catch (Exception e) {
                            System.err.println("Failed to send reopened notification to user " + participantId + ": " + e.getMessage());
                        }
                    }
                }
            } catch (Exception e) {
                // Log notification errors but don't fail the leave operation
                System.err.println("Failed to send notifications for match leave: " + e.getMessage());
            }
        } else {
            System.err.println("DEBUG: Failed to remove user from match participants");
            throw new RuntimeException("Failed to remove user from match participants");
        }

        System.out.println("DEBUG: leaveMatch completed successfully");
        return removed;
    }

    public void deleteMatch(String matchId, String userId) {
        Optional<Match> matchOpt = matchRepository.findById(matchId);
        if (matchOpt.isEmpty()) {
            throw new RuntimeException("Match not found");
        }
        Match match = matchOpt.get();

        // Only organizer can delete the match
        if (!match.getOrganizerId().equals(userId)) {
            throw new RuntimeException("Only organizer can delete the match");
        }

        matchRepository.delete(match);
    }

    public Match cancelMatch(String matchId, String userId) {
        Optional<Match> matchOpt = matchRepository.findById(matchId);
        if (matchOpt.isEmpty()) {
            throw new RuntimeException("Match not found");
        }
        Match match = matchOpt.get();

        // Only organizer can cancel the match
        if (!match.getOrganizerId().equals(userId)) {
            throw new RuntimeException("Only organizer can cancel the match");
        }

        match.setStatus(MatchStatus.CANCELLED);
        match.setUpdatedAt(LocalDateTime.now());

        return matchRepository.save(match);
    }

    /**
     * Automatically clean up expired matches
     * This method can be called by a scheduled task or manually
     */
    public int cleanupExpiredMatches() {
        LocalDateTime cutoffTime = LocalDateTime.now().minusHours(2); // Grace period of 2 hours after match time
        List<Match> expiredMatches = matchRepository.findByMatchDateBeforeAndStatusIn(
            cutoffTime, 
            List.of(MatchStatus.OPEN, MatchStatus.FULL)
        );
        
        for (Match match : expiredMatches) {
            match.setStatus(MatchStatus.COMPLETED);
            match.setUpdatedAt(LocalDateTime.now());
            matchRepository.save(match);
        }
        
        return expiredMatches.size();
    }
    
    /**
     * Delete matches that have been completed for more than 30 days
     */
    public int deleteOldCompletedMatches() {
        LocalDateTime cutoffTime = LocalDateTime.now().minusDays(30);
        List<Match> oldMatches = matchRepository.findByStatusAndUpdatedAtBefore(
            MatchStatus.COMPLETED, 
            cutoffTime
        );
        
        matchRepository.deleteAll(oldMatches);
        return oldMatches.size();
    }
}



