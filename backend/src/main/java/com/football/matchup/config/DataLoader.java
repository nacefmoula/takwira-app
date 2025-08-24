package com.football.matchup.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {
    private static final Logger logger = LoggerFactory.getLogger(DataLoader.class);

    @Override
    public void run(String... args) throws Exception {
        // No need to initialize roles in MongoDB - they are stored as strings in User entities
        logger.info("MongoDB DataLoader: Application started successfully");
    }
}
