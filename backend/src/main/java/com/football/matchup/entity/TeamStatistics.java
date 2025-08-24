package com.football.matchup.entity;

import java.time.LocalDateTime;

public class TeamStatistics {
    private int matchesPlayed = 0;
    private int wins = 0;
    private int draws = 0;
    private int losses = 0;
    private int goalsFor = 0;
    private int goalsAgainst = 0;
    private int cleanSheets = 0;
    private int yellowCards = 0;
    private int redCards = 0;
    private double winPercentage = 0.0;
    private double averageGoalsPerMatch = 0.0;
    private String currentForm = ""; // e.g., "WWDLW"
    private LocalDateTime lastMatchDate;
    private LocalDateTime lastUpdateDate;
    
    // Season-specific statistics
    private String currentSeason = "";
    private int seasonWins = 0;
    private int seasonDraws = 0;
    private int seasonLosses = 0;
    private int seasonGoalsFor = 0;
    private int seasonGoalsAgainst = 0;
    
    // Constructors
    public TeamStatistics() {
        this.lastUpdateDate = LocalDateTime.now();
    }
    
    // Getters and Setters
    public int getMatchesPlayed() {
        return matchesPlayed;
    }
    
    public void setMatchesPlayed(int matchesPlayed) {
        this.matchesPlayed = matchesPlayed;
        updateCalculatedStats();
    }
    
    public int getWins() {
        return wins;
    }
    
    public void setWins(int wins) {
        this.wins = wins;
        updateCalculatedStats();
    }
    
    public int getDraws() {
        return draws;
    }
    
    public void setDraws(int draws) {
        this.draws = draws;
        updateCalculatedStats();
    }
    
    public int getLosses() {
        return losses;
    }
    
    public void setLosses(int losses) {
        this.losses = losses;
        updateCalculatedStats();
    }
    
    public int getGoalsFor() {
        return goalsFor;
    }
    
    public void setGoalsFor(int goalsFor) {
        this.goalsFor = goalsFor;
        updateCalculatedStats();
    }
    
    public int getGoalsAgainst() {
        return goalsAgainst;
    }
    
    public void setGoalsAgainst(int goalsAgainst) {
        this.goalsAgainst = goalsAgainst;
        updateCalculatedStats();
    }
    
    public int getCleanSheets() {
        return cleanSheets;
    }
    
    public void setCleanSheets(int cleanSheets) {
        this.cleanSheets = cleanSheets;
    }
    
    public int getYellowCards() {
        return yellowCards;
    }
    
    public void setYellowCards(int yellowCards) {
        this.yellowCards = yellowCards;
    }
    
    public int getRedCards() {
        return redCards;
    }
    
    public void setRedCards(int redCards) {
        this.redCards = redCards;
    }
    
    public double getWinPercentage() {
        return winPercentage;
    }
    
    public void setWinPercentage(double winPercentage) {
        this.winPercentage = winPercentage;
    }
    
    public double getAverageGoalsPerMatch() {
        return averageGoalsPerMatch;
    }
    
    public void setAverageGoalsPerMatch(double averageGoalsPerMatch) {
        this.averageGoalsPerMatch = averageGoalsPerMatch;
    }
    
    public String getCurrentForm() {
        return currentForm;
    }
    
    public void setCurrentForm(String currentForm) {
        this.currentForm = currentForm;
    }
    
    public LocalDateTime getLastMatchDate() {
        return lastMatchDate;
    }
    
    public void setLastMatchDate(LocalDateTime lastMatchDate) {
        this.lastMatchDate = lastMatchDate;
    }
    
    public LocalDateTime getLastUpdateDate() {
        return lastUpdateDate;
    }
    
    public void setLastUpdateDate(LocalDateTime lastUpdateDate) {
        this.lastUpdateDate = lastUpdateDate;
    }
    
    public String getCurrentSeason() {
        return currentSeason;
    }
    
    public void setCurrentSeason(String currentSeason) {
        this.currentSeason = currentSeason;
    }
    
    public int getSeasonWins() {
        return seasonWins;
    }
    
    public void setSeasonWins(int seasonWins) {
        this.seasonWins = seasonWins;
    }
    
    public int getSeasonDraws() {
        return seasonDraws;
    }
    
    public void setSeasonDraws(int seasonDraws) {
        this.seasonDraws = seasonDraws;
    }
    
    public int getSeasonLosses() {
        return seasonLosses;
    }
    
    public void setSeasonLosses(int seasonLosses) {
        this.seasonLosses = seasonLosses;
    }
    
    public int getSeasonGoalsFor() {
        return seasonGoalsFor;
    }
    
    public void setSeasonGoalsFor(int seasonGoalsFor) {
        this.seasonGoalsFor = seasonGoalsFor;
    }
    
    public int getSeasonGoalsAgainst() {
        return seasonGoalsAgainst;
    }
    
    public void setSeasonGoalsAgainst(int seasonGoalsAgainst) {
        this.seasonGoalsAgainst = seasonGoalsAgainst;
    }
    
    // Helper methods
    public void recordWin(int goalsFor, int goalsAgainst) {
        this.matchesPlayed++;
        this.wins++;
        this.seasonWins++;
        this.goalsFor += goalsFor;
        this.goalsAgainst += goalsAgainst;
        this.seasonGoalsFor += goalsFor;
        this.seasonGoalsAgainst += goalsAgainst;
        
        if (goalsAgainst == 0) {
            this.cleanSheets++;
        }
        
        updateForm('W');
        updateCalculatedStats();
        this.lastMatchDate = LocalDateTime.now();
        this.lastUpdateDate = LocalDateTime.now();
    }
    
    public void recordDraw(int goalsFor, int goalsAgainst) {
        this.matchesPlayed++;
        this.draws++;
        this.seasonDraws++;
        this.goalsFor += goalsFor;
        this.goalsAgainst += goalsAgainst;
        this.seasonGoalsFor += goalsFor;
        this.seasonGoalsAgainst += goalsAgainst;
        
        if (goalsAgainst == 0) {
            this.cleanSheets++;
        }
        
        updateForm('D');
        updateCalculatedStats();
        this.lastMatchDate = LocalDateTime.now();
        this.lastUpdateDate = LocalDateTime.now();
    }
    
    public void recordLoss(int goalsFor, int goalsAgainst) {
        this.matchesPlayed++;
        this.losses++;
        this.seasonLosses++;
        this.goalsFor += goalsFor;
        this.goalsAgainst += goalsAgainst;
        this.seasonGoalsFor += goalsFor;
        this.seasonGoalsAgainst += goalsAgainst;
        
        if (goalsAgainst == 0) {
            this.cleanSheets++;
        }
        
        updateForm('L');
        updateCalculatedStats();
        this.lastMatchDate = LocalDateTime.now();
        this.lastUpdateDate = LocalDateTime.now();
    }
    
    private void updateForm(char result) {
        if (this.currentForm.length() >= 5) {
            this.currentForm = this.currentForm.substring(1) + result;
        } else {
            this.currentForm += result;
        }
    }
    
    private void updateCalculatedStats() {
        if (this.matchesPlayed > 0) {
            this.winPercentage = Math.round((double) this.wins / this.matchesPlayed * 100.0 * 100.0) / 100.0;
            this.averageGoalsPerMatch = Math.round((double) this.goalsFor / this.matchesPlayed * 100.0) / 100.0;
        }
        this.lastUpdateDate = LocalDateTime.now();
    }
    
    public int getPoints() {
        return (wins * 3) + (draws * 1);
    }
    
    public int getGoalDifference() {
        return goalsFor - goalsAgainst;
    }
    
    public int getSeasonPoints() {
        return (seasonWins * 3) + (seasonDraws * 1);
    }
    
    public int getSeasonGoalDifference() {
        return seasonGoalsFor - seasonGoalsAgainst;
    }
}