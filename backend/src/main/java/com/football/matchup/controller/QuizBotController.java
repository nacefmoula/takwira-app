package com.football.matchup.controller;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/quiz-bot")
public class QuizBotController {
    private static final Logger logger = LoggerFactory.getLogger(QuizBotController.class);

    // Ollama local endpoint and model name
    private static final String OLLAMA_URL = "http://localhost:11434/api/generate";
    private static final String MODEL_NAME = "mistral";

    @PostMapping
    public ResponseEntity<?> askQuizBot(@RequestBody Map<String, Object> payload) {
        logger.info("Received request at /api/quiz-bot with payload: {}", payload);
        if (!payload.containsKey("prompt")) {
            return ResponseEntity.badRequest().body("Missing 'prompt' in request body");
        }
        String prompt = String.valueOf(payload.get("prompt"));

        // Prepare Ollama request
        Map<String, Object> ollamaRequest = new HashMap<>();
        ollamaRequest.put("model", MODEL_NAME);
        ollamaRequest.put("prompt", prompt);
        ollamaRequest.put("stream", false); // get full response at once

        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(ollamaRequest, headers);
        try {
            logger.info("Sending request to Ollama at {}", OLLAMA_URL);
            ResponseEntity<String> response = restTemplate.postForEntity(OLLAMA_URL, request, String.class);
            logger.info("Ollama response status: {}", response.getStatusCode());
            logger.debug("Ollama response body: {}", response.getBody());
            return ResponseEntity.status(response.getStatusCode()).body(response.getBody());
        } catch (Exception e) {
            logger.error("Error calling Ollama: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error: " + e.getMessage());
        }
    }
}
