package com.football.matchup.repository;

import com.football.matchup.entity.Match;
import com.football.matchup.entity.MatchStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface MatchRepository extends MongoRepository<Match, String> {
    // Original methods - keep for backward compatibility but encourage pagination
    List<Match> findByStatus(MatchStatus status);
    
    List<Match> findByMatchDateBetweenOrderByMatchDateAsc(LocalDateTime startDate, LocalDateTime endDate);
    
    List<Match> findByOrganizerIdOrderByMatchDateDesc(String organizerId);
    
    @Query("{ 'participantIds': ?0 }")
    List<Match> findByParticipantId(String userId);
    
    List<Match> findByGroupIdOrderByMatchDateAsc(String groupId);
    
    @Query("{ 'status': 'OPEN', $expr: { $lt: ['$currentParticipants', '$maxParticipants'] } }")
    List<Match> findAvailableMatches();
    
    // Paginated versions for better performance - RECOMMENDED FOR PRODUCTION
    Page<Match> findByStatus(MatchStatus status, Pageable pageable);
    
    Page<Match> findByMatchDateBetweenOrderByMatchDateAsc(LocalDateTime startDate, LocalDateTime endDate, Pageable pageable);
    
    Page<Match> findByOrganizerIdOrderByMatchDateDesc(String organizerId, Pageable pageable);
    
    @Query("{ 'participantIds': ?0 }")
    Page<Match> findByParticipantId(String userId, Pageable pageable);
    
    Page<Match> findByGroupIdOrderByMatchDateAsc(String groupId, Pageable pageable);
    
    @Query("{ 'status': 'OPEN', $expr: { $lt: ['$currentParticipants', '$maxParticipants'] } }")
    Page<Match> findAvailableMatches(Pageable pageable);
    
    // Additional useful queries with pagination support
    @Query("{ 'matchDate': { $gte: ?0 } }")
    Page<Match> findUpcomingMatches(LocalDateTime now, Pageable pageable);
    
    @Query("{ 'location': { $regex: ?0, $options: 'i' } }")
    Page<Match> findByLocationContainingIgnoreCase(String location, Pageable pageable);
    
    @Query("{ 'title': { $regex: ?0, $options: 'i' } }")
    Page<Match> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    
    // Methods for automatic cleanup
    List<Match> findByMatchDateBeforeAndStatusIn(LocalDateTime cutoffDate, List<MatchStatus> statuses);
    
    List<Match> findByStatusAndUpdatedAtBefore(MatchStatus status, LocalDateTime cutoffDate);
}
