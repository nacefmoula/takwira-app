package com.football.matchup.controller;

import com.football.matchup.service.LineupSuggestionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/lineup")
public class LineupController {

    @Autowired
    private LineupSuggestionService lineupSuggestionService;

    @PostMapping("/suggest")
    public Map<String, Object> suggestLineup(@RequestBody Map<String, Object> requestBody) {
        List<String> suggestions = lineupSuggestionService.suggestLineup(requestBody);
        Map<String, Object> response = new HashMap<>();
        response.put("suggested_lineup", suggestions);
        return response;
    }
}