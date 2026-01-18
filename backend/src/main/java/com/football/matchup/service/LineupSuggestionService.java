package com.football.matchup.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.List;
import java.util.Map;
import java.util.Collections;

@Service
public class LineupSuggestionService {

    @Autowired
    private RestTemplate restTemplate;

    public List<String> suggestLineup(Map<String, Object> requestBody) {
        String url = "http://localhost:5000/suggest-lineup";
        
        // <-- Insert HERE
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);

        if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
            Object suggested = response.getBody().get("suggested_lineup");
            if (suggested instanceof List<?>) {
                //noinspection unchecked
                return (List<String>) suggested;
            }
        }
        return Collections.emptyList();
    }
}