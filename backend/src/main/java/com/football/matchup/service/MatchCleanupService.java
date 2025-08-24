package com.football.matchup.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Service for automatically cleaning up expired matches
 */
@Service
public class MatchCleanupService {

    private static final Logger logger = LoggerFactory.getLogger(MatchCleanupService.class);

    @Autowired
    private MatchService matchService;

    /**
     * Runs every hour to mark expired matches as completed
     * Cron: "0 0 * * * *" means at minute 0 of every hour
     */
    @Scheduled(cron = "0 0 * * * *")
    public void markExpiredMatches() {
        try {
            logger.info("Starting automatic cleanup of expired matches...");
            int expiredCount = matchService.cleanupExpiredMatches();
            logger.info("Marked {} expired matches as completed", expiredCount);
        } catch (Exception e) {
            logger.error("Error during expired matches cleanup: {}", e.getMessage(), e);
        }
    }

    /**
     * Runs daily at 2 AM to delete old completed matches
     * Cron: "0 0 2 * * *" means at 2:00 AM every day
     */
    @Scheduled(cron = "0 0 2 * * *")
    public void deleteOldMatches() {
        try {
            logger.info("Starting automatic deletion of old completed matches...");
            int deletedCount = matchService.deleteOldCompletedMatches();
            logger.info("Deleted {} old completed matches", deletedCount);
        } catch (Exception e) {
            logger.error("Error during old matches deletion: {}", e.getMessage(), e);
        }
    }

    /**
     * Manual cleanup method that can be called via API
     */
    public CleanupResult performManualCleanup() {
        try {
            int expiredCount = matchService.cleanupExpiredMatches();
            int deletedCount = matchService.deleteOldCompletedMatches();
            
            CleanupResult result = new CleanupResult();
            result.setExpiredMatchesMarked(expiredCount);
            result.setOldMatchesDeleted(deletedCount);
            result.setSuccess(true);
            result.setMessage("Cleanup completed successfully");
            
            logger.info("Manual cleanup completed: {} expired matches marked, {} old matches deleted", 
                       expiredCount, deletedCount);
            
            return result;
        } catch (Exception e) {
            CleanupResult result = new CleanupResult();
            result.setSuccess(false);
            result.setMessage("Cleanup failed: " + e.getMessage());
            logger.error("Manual cleanup failed: {}", e.getMessage(), e);
            return result;
        }
    }

    public static class CleanupResult {
        private int expiredMatchesMarked;
        private int oldMatchesDeleted;
        private boolean success;
        private String message;

        // Getters and setters
        public int getExpiredMatchesMarked() {
            return expiredMatchesMarked;
        }

        public void setExpiredMatchesMarked(int expiredMatchesMarked) {
            this.expiredMatchesMarked = expiredMatchesMarked;
        }

        public int getOldMatchesDeleted() {
            return oldMatchesDeleted;
        }

        public void setOldMatchesDeleted(int oldMatchesDeleted) {
            this.oldMatchesDeleted = oldMatchesDeleted;
        }

        public boolean isSuccess() {
            return success;
        }

        public void setSuccess(boolean success) {
            this.success = success;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }
    }
}
