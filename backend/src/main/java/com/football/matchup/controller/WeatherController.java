package com.football.matchup.controller;

import com.football.matchup.service.WeatherService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/weather")
@CrossOrigin(origins = "*")
public class WeatherController {
    
    @Autowired
    private WeatherService weatherService;
    
    @GetMapping("/current")
    public ResponseEntity<Map<String, Object>> getCurrentWeather(@RequestParam String location) {
        try {
            Map<String, Object> weatherData = weatherService.getCurrentWeather(location);
            return ResponseEntity.ok(weatherData);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to get weather data");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }
    
    @GetMapping("/forecast")
    public ResponseEntity<Map<String, Object>> getForecast(
            @RequestParam String location, 
            @RequestParam(defaultValue = "5") int days) {
        try {
            Map<String, Object> forecastData = weatherService.getForecast(location, days);
            return ResponseEntity.ok(forecastData);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to get forecast data");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }
    
    @GetMapping("/match")
    public ResponseEntity<Map<String, Object>> getWeatherForMatch(
            @RequestParam String location, 
            @RequestParam long matchTimestamp) {
        try {
            Map<String, Object> matchWeatherData = weatherService.getWeatherForMatch(location, matchTimestamp);
            return ResponseEntity.ok(matchWeatherData);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to get match weather data");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }
    
    @PostMapping("/suitability")
    public ResponseEntity<Map<String, Object>> checkWeatherSuitability(@RequestBody Map<String, Object> weatherData) {
        try {
            boolean suitable = weatherService.isWeatherSuitableForFootball(weatherData);
            String advice = weatherService.getWeatherAdvice(weatherData);
            
            Map<String, Object> response = new HashMap<>();
            response.put("suitable", suitable);
            response.put("advice", advice);
            response.put("weatherData", weatherData);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to check weather suitability");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }
    
    @GetMapping("/advice")
    public ResponseEntity<Map<String, Object>> getWeatherAdvice(@RequestParam String location) {
        try {
            Map<String, Object> weatherData = weatherService.getCurrentWeather(location);
            boolean suitable = weatherService.isWeatherSuitableForFootball(weatherData);
            String advice = weatherService.getWeatherAdvice(weatherData);
            
            Map<String, Object> response = new HashMap<>();
            response.put("suitable", suitable);
            response.put("advice", advice);
            response.put("weatherData", weatherData);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("error", "Failed to get weather advice");
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.status(500).body(errorResponse);
        }
    }
}