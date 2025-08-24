package com.football.matchup.config;

import com.football.matchup.entity.Message;
import com.football.matchup.entity.Conversation;
import com.football.matchup.entity.Match;
import com.football.matchup.entity.MatchGroup;
import com.football.matchup.entity.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.data.mongodb.core.index.IndexOperations;

import jakarta.annotation.PostConstruct;

@Configuration
public class MongoIndexConfig {
    private static final Logger logger = LoggerFactory.getLogger(MongoIndexConfig.class);

    @Autowired
    private MongoTemplate mongoTemplate;

    @PostConstruct
    public void initIndexes() {
        try {
            createUserIndexes();
            createMatchIndexes();
            createMatchGroupIndexes();
            createMessageIndexes();
            createConversationIndexes();
            logger.info("Database indexes initialized successfully");
        } catch (Exception e) {
            logger.warn("Some indexes may already exist, attempting recreation: {}", e.getMessage());
            // If indexes already exist, try to recreate them
            recreateIndexes();
        }
    }

    private void recreateIndexes() {
        try {
            // Drop existing indexes and recreate them
            IndexOperations userIndexOps = mongoTemplate.indexOps(User.class);
            IndexOperations matchIndexOps = mongoTemplate.indexOps(Match.class);
            IndexOperations matchGroupIndexOps = mongoTemplate.indexOps(MatchGroup.class);
            IndexOperations conversationIndexOps = mongoTemplate.indexOps(Conversation.class);
            IndexOperations messageIndexOps = mongoTemplate.indexOps(Message.class);
            
            // Drop all non-default indexes
            userIndexOps.dropAllIndexes();
            matchIndexOps.dropAllIndexes();
            matchGroupIndexOps.dropAllIndexes();
            conversationIndexOps.dropAllIndexes();
            messageIndexOps.dropAllIndexes();
            
            // Wait a moment for the drops to complete
            Thread.sleep(1000);
            
            // Recreate indexes
            createUserIndexes();
            createMatchIndexes();
            createMatchGroupIndexes();
            createMessageIndexes();
            createConversationIndexes();
        } catch (Exception e) {
            logger.error("Failed to recreate indexes: {}", e.getMessage());
        }
    }

    private void createMessageIndexes() {
        IndexOperations messageIndexOps = mongoTemplate.indexOps(Message.class);

        // Index for finding messages by conversation ID and sort by sent date
        messageIndexOps.ensureIndex(new Index()
                .on("conversationId", Sort.Direction.ASC)
                .on("sentAt", Sort.Direction.DESC)
                .named("conversationId_sentAt_idx"));

        // Index for finding unread messages by receiver
        messageIndexOps.ensureIndex(new Index()
                .on("receiverId", Sort.Direction.ASC)
                .on("isRead", Sort.Direction.ASC)
                .named("receiverId_isRead_idx"));

        // Index for finding unread messages by conversation and receiver
        messageIndexOps.ensureIndex(new Index()
                .on("conversationId", Sort.Direction.ASC)
                .on("receiverId", Sort.Direction.ASC)
                .on("isRead", Sort.Direction.ASC)
                .named("conversation_receiver_read_idx"));

        // Index for sender queries
        messageIndexOps.ensureIndex(new Index()
                .on("senderId", Sort.Direction.ASC)
                .on("sentAt", Sort.Direction.DESC)
                .named("senderId_sentAt_idx"));

        // Index for match-related messages
        messageIndexOps.ensureIndex(new Index()
                .on("relatedMatchId", Sort.Direction.ASC)
                .on("sentAt", Sort.Direction.DESC)
                .named("relatedMatchId_sentAt_idx"));
    }

    private void createConversationIndexes() {
        IndexOperations conversationIndexOps = mongoTemplate.indexOps(Conversation.class);

        // Index for finding conversations by participant (sparse to handle array queries efficiently)
        conversationIndexOps.ensureIndex(new Index()
                .on("participantIds", Sort.Direction.ASC)
                .named("participantIds_sparse_idx")
                .sparse());

        // Index for sorting conversations by last message time
        conversationIndexOps.ensureIndex(new Index()
                .on("lastMessageAt", Sort.Direction.DESC)
                .named("lastMessageAt_desc_idx"));

        // Index for match-related conversations
        conversationIndexOps.ensureIndex(new Index()
                .on("relatedMatchId", Sort.Direction.ASC)
                .named("relatedMatchId_asc_idx"));

        // Compound index for participant and last message queries
        conversationIndexOps.ensureIndex(new Index()
                .on("participantIds", Sort.Direction.ASC)
                .on("lastMessageAt", Sort.Direction.DESC)
                .named("participant_lastMessage_idx"));
    }

    private void createUserIndexes() {
        IndexOperations userIndexOps = mongoTemplate.indexOps(User.class);

        // These indexes likely already exist due to @Indexed annotations, but ensure they're optimized
        userIndexOps.ensureIndex(new Index()
                .on("username", Sort.Direction.ASC)
                .named("username_unique_idx")
                .unique());

        userIndexOps.ensureIndex(new Index()
                .on("email", Sort.Direction.ASC)
                .named("email_unique_idx")
                .unique());

        // Index for user search by name
        userIndexOps.ensureIndex(new Index()
                .on("firstName", Sort.Direction.ASC)
                .on("lastName", Sort.Direction.ASC)
                .named("name_search_idx"));

        // Index for location-based searches
        userIndexOps.ensureIndex(new Index()
                .on("location", Sort.Direction.ASC)
                .named("location_idx")
                .sparse());
    }

    private void createMatchIndexes() {
        IndexOperations matchIndexOps = mongoTemplate.indexOps(Match.class);

        // Primary query index: status and match date (most common query)
        matchIndexOps.ensureIndex(new Index()
                .on("status", Sort.Direction.ASC)
                .on("matchDate", Sort.Direction.ASC)
                .named("status_matchDate_idx"));

        // Index for date range queries
        matchIndexOps.ensureIndex(new Index()
                .on("matchDate", Sort.Direction.ASC)
                .named("matchDate_asc_idx"));

        // Index for organizer's matches
        matchIndexOps.ensureIndex(new Index()
                .on("organizerId", Sort.Direction.ASC)
                .on("matchDate", Sort.Direction.DESC)
                .named("organizer_date_idx"));

        // Index for participant queries
        matchIndexOps.ensureIndex(new Index()
                .on("participantIds", Sort.Direction.ASC)
                .named("participantIds_idx")
                .sparse());

        // Index for group matches
        matchIndexOps.ensureIndex(new Index()
                .on("groupId", Sort.Direction.ASC)
                .on("matchDate", Sort.Direction.ASC)
                .named("group_date_idx"));

        // Index for location-based searches
        matchIndexOps.ensureIndex(new Index()
                .on("location", Sort.Direction.ASC)
                .named("location_match_idx"));

        // Index for available matches optimization
        matchIndexOps.ensureIndex(new Index()
                .on("status", Sort.Direction.ASC)
                .on("currentParticipants", Sort.Direction.ASC)
                .on("maxParticipants", Sort.Direction.ASC)
                .named("availability_idx"));

        // Index for cleanup operations
        matchIndexOps.ensureIndex(new Index()
                .on("matchDate", Sort.Direction.ASC)
                .on("status", Sort.Direction.ASC)
                .named("cleanup_idx"));
    }

    private void createMatchGroupIndexes() {
        IndexOperations matchGroupIndexOps = mongoTemplate.indexOps(MatchGroup.class);

        // Index for creator's groups
        matchGroupIndexOps.ensureIndex(new Index()
                .on("creatorId", Sort.Direction.ASC)
                .on("createdAt", Sort.Direction.DESC)
                .named("creator_created_idx"));

        // Index for member queries
        matchGroupIndexOps.ensureIndex(new Index()
                .on("memberIds", Sort.Direction.ASC)
                .named("memberIds_idx")
                .sparse());

        // Index for location-based searches
        matchGroupIndexOps.ensureIndex(new Index()
                .on("location", Sort.Direction.ASC)
                .named("location_group_idx"));

        // Index for name searches
        matchGroupIndexOps.ensureIndex(new Index()
                .on("name", Sort.Direction.ASC)
                .named("name_group_idx"));

        // Compound index for user group queries (creator or member)
        matchGroupIndexOps.ensureIndex(new Index()
                .on("creatorId", Sort.Direction.ASC)
                .on("createdAt", Sort.Direction.DESC)
                .named("creator_priority_idx"));
    }
}
