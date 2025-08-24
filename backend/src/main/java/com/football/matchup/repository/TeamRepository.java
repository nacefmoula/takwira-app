package com.football.matchup.repository;

import com.football.matchup.entity.Team;
import com.football.matchup.entity.TeamType;
import com.football.matchup.entity.TeamVisibility;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamRepository extends MongoRepository<Team, String> {
    
    // Find teams by creator
    List<Team> findByCreatorIdAndActiveTrue(String creatorId);
    
    // Find teams where user is a member
    @Query("{ 'members.userId': ?0, 'active': true }")
    List<Team> findByMemberUserId(String userId);
    
    // Find public teams
    List<Team> findByVisibilityAndActiveTrue(TeamVisibility visibility);
    
    // Find teams by type
    List<Team> findByTypeAndVisibilityAndActiveTrue(TeamType type, TeamVisibility visibility);
    
    // Find teams by location
    @Query("{ 'location': { $regex: ?0, $options: 'i' }, 'visibility': 'PUBLIC', 'active': true }")
    List<Team> findByLocationContainingIgnoreCaseAndPublic(String location);
    
    // Find teams by name
    @Query("{ 'name': { $regex: ?0, $options: 'i' }, 'visibility': 'PUBLIC', 'active': true }")
    List<Team> findByNameContainingIgnoreCaseAndPublic(String name);
    
    // Search teams
    @Query("{ $or: [ " +
           "{ 'name': { $regex: ?0, $options: 'i' } }, " +
           "{ 'description': { $regex: ?0, $options: 'i' } }, " +
           "{ 'location': { $regex: ?0, $options: 'i' } } " +
           "], 'visibility': 'PUBLIC', 'active': true }")
    List<Team> searchPublicTeams(String searchTerm);
    
    // Find teams with available spots
    @Query("{ 'visibility': 'PUBLIC', 'active': true, $expr: { $lt: [{ $size: '$members' }, '$settings.maxMembers'] } }")
    List<Team> findPublicTeamsWithAvailableSpots();
    
    // Check if team name exists for creator
    boolean existsByNameAndCreatorIdAndActiveTrue(String name, String creatorId);
    
    // Count teams by creator
    long countByCreatorIdAndActiveTrue(String creatorId);
    
    // Find recently created teams
    List<Team> findByVisibilityAndActiveTrueOrderByCreatedAtDesc(TeamVisibility visibility);
    
    // Find teams by type and location
    @Query("{ 'type': ?0, 'location': { $regex: ?1, $options: 'i' }, 'visibility': 'PUBLIC', 'active': true }")
    List<Team> findByTypeAndLocationContainingIgnoreCaseAndPublic(TeamType type, String location);
}