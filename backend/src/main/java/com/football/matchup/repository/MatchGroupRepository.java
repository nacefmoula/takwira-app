package com.football.matchup.repository;

import com.football.matchup.entity.MatchGroup;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatchGroupRepository extends MongoRepository<MatchGroup, String> {
    List<MatchGroup> findByCreatorIdOrderByCreatedAtDesc(String creatorId);
    
    @Query("{ 'memberIds': ?0 }")
    List<MatchGroup> findByMemberId(String userId);
    
    @Query("{ 'name': { $regex: ?0, $options: 'i' } }")
    List<MatchGroup> findByNameContainingIgnoreCase(String name);
    
    @Query("{ 'location': { $regex: ?0, $options: 'i' } }")
    List<MatchGroup> findByLocationContainingIgnoreCase(String location);
    
    @Query("{ '$or': [ { 'creatorId': ?0 }, { 'memberIds': ?0 } ] }")
    List<MatchGroup> findUserGroups(String userId);
}
