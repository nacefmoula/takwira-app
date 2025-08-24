package com.football.matchup.service;

import com.football.matchup.dto.notification.NotificationDTO;
import com.football.matchup.entity.Match;
import com.football.matchup.entity.MatchStatus;
import com.football.matchup.entity.User;
import com.football.matchup.repository.MatchRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Service for monitoring match status changes and sending notifications
 */
@Service
public class MatchNotificationService {
    
    private static final Logger logger = LoggerFactory.getLogger(MatchNotificationService.class);
    
    @Autowired
    private MatchRepository matchRepository;
    
    @Autowired
    private NotificationService notificationService;
    
    @Autowired
    private UserService userService;
    
    /**
     * Check for matches that have passed their date and notify participants
     * Runs every 30 minutes
     */
    @Scheduled(fixedRate = 1800000) // 30 minutes
    public void checkExpiredMatches() {
        logger.info("Checking for expired matches...");
        
        try {
            LocalDateTime now = LocalDateTime.now();
            List<Match> allMatches = matchRepository.findAll();
            
            for (Match match : allMatches) {
                if (match.getMatchDate() != null && match.getMatchDate().isBefore(now)) {
                    if (!match.getStatus().equals(MatchStatus.COMPLETED) && !match.getStatus().equals(MatchStatus.CANCELLED)) {
                        handleExpiredMatch(match);
                    }
                }
            }
        } catch (Exception e) {
            logger.error("Error checking expired matches: {}", e.getMessage());
        }
    }
    
    /**
     * Handle expired match - notify participants and update status
     */
    private void handleExpiredMatch(Match match) {
        logger.info("Processing expired match: {} at {}", match.getTitle(), match.getLocation());
        
        try {
            // Update match status
            match.setStatus(MatchStatus.COMPLETED);
            matchRepository.save(match);
            
            // Notify all participants
            Set<String> participantIds = match.getParticipantIds();
            if (!participantIds.isEmpty()) {
                for (String participantId : participantIds) {
                    try {
                        Optional<User> participantOpt = userService.getUserById(participantId);
                        if (participantOpt.isPresent()) {
                            sendMatchCompletedNotification(participantOpt.get().getId(), match);
                        }
                    } catch (Exception e) {
                        logger.error("Failed to notify participant {}: {}", participantId, e.getMessage());
                    }
                }
            }
            
            logger.info("Notified {} participants about completed match: {}", participantIds.size(), match.getTitle());
        } catch (Exception e) {
            logger.error("Failed to process expired match {}: {}", match.getId(), e.getMessage());
        }
    }
    
    /**
     * Send match completed notification to a user
     */
    private void sendMatchCompletedNotification(String userId, Match match) {
        String message = String.format(
            "Your match '%s' at %s has been completed. We hope you had a great game!",
            match.getTitle(),
            match.getLocation()
        );
        
        NotificationDTO notification = new NotificationDTO(
            userId,
            NotificationDTO.NotificationType.MATCH_STATUS_CHANGE,
            "Match Completed",
            message,
            null,
            Map.of(
                "matchId", match.getId(),
                "location", match.getLocation(),
                "matchDate", match.getMatchDate().toString(),
                "status", "COMPLETED",
                "participants", match.getCurrentParticipants()
            )
        );
        
        notificationService.sendToUser(userId, notification);
    }
    
    /**
     * Check for matches starting soon and send reminders
     * Runs every 15 minutes
     */
    @Scheduled(fixedRate = 900000) // 15 minutes
    public void checkUpcomingMatches() {
        logger.info("Checking for upcoming matches...");
        
        try {
            LocalDateTime now = LocalDateTime.now();
            LocalDateTime thirtyMinutesFromNow = now.plusMinutes(30);
            LocalDateTime oneHourFromNow = now.plusHours(1);
            
            List<Match> allMatches = matchRepository.findAll();
            
            for (Match match : allMatches) {
                if (match.getMatchDate() != null && 
                    match.getMatchDate().isAfter(now) && 
                    match.getMatchDate().isBefore(oneHourFromNow) &&
                    match.getStatus().equals("OPEN")) {
                    
                    // Send 30-minute reminder
                    if (match.getMatchDate().isBefore(thirtyMinutesFromNow)) {
                        sendMatchReminderNotifications(match, "30 minutes");
                    }
                }
            }
        } catch (Exception e) {
            logger.error("Error checking upcoming matches: {}", e.getMessage());
        }
    }
    
    /**
     * Send match reminder notifications to all participants
     */
    private void sendMatchReminderNotifications(Match match, String timeUntil) {
        Set<String> participantIds = match.getParticipantIds();
        
        for (String participantId : participantIds) {
            try {
                Optional<User> participantOpt = userService.getUserById(participantId);
                if (participantOpt.isPresent()) {
                    User participant = participantOpt.get();
                    String message = String.format(
                        "Reminder: Your match '%s' at %s starts in %s!",
                        match.getTitle(),
                        match.getLocation(),
                        timeUntil
                    );
                    
                    NotificationDTO notification = new NotificationDTO(
                        participant.getId(),
                        NotificationDTO.NotificationType.MATCH_REMINDER,
                        "Match Starting Soon",
                        message,
                        null,
                        Map.of(
                            "matchId", match.getId(),
                            "location", match.getLocation(),
                            "matchDate", match.getMatchDate().toString(),
                            "timeUntil", timeUntil
                        )
                    );
                    
                    notificationService.sendToUser(participant.getId(), notification);
                }
            } catch (Exception e) {
                logger.error("Failed to send reminder to participant {}: {}", participantId, e.getMessage());
            }
        }
        
        logger.info("Sent {} minute reminders to {} participants for match: {}", 
                   timeUntil, participantIds.size(), match.getTitle());
    }
    
    /**
     * Manually trigger notification check (for testing)
     */
    public void triggerNotificationCheck() {
        logger.info("Manually triggering notification checks...");
        checkExpiredMatches();
        checkUpcomingMatches();
    }
}
