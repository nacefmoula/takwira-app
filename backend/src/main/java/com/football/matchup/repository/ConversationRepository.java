package com.football.matchup.repository;

import com.football.matchup.entity.Conversation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConversationRepository extends MongoRepository<Conversation, String> {
    
    @Query("{ 'participantIds': { $all: [?0, ?1] } }")
    Optional<Conversation> findByParticipants(String userId1, String userId2);
    
    @Query("{ 'participantIds': ?0 }")
    List<Conversation> findByParticipantIdsContaining(String userId);
    
    @Query("{ 'participantIds': ?0 }")
    List<Conversation> findAllByParticipantIdsOrderByLastMessageAtDesc(String userId);
}
