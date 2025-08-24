package com.football.matchup;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class FootballMatchupApplication {

    public static void main(String[] args) {
        SpringApplication.run(FootballMatchupApplication.class, args);
    }
}
