package com.football.matchup.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.HashMap;
import java.util.Map;

@Service
public class WeatherService {
    
    @Value("${openweathermap.api.key:}")
    private String apiKey;
    
    @Value("${openweathermap.api.url:https://api.openweathermap.org/data/2.5}")
    private String apiUrl;
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    
    public WeatherService() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }
    
    public Map<String, Object> getCurrentWeather(String location) {
        try {
            if (apiKey == null || apiKey.isEmpty()) {
                return createMockWeatherData(location);
            }
            
            String url = String.format("%s/weather?q=%s&appid=%s&units=metric", 
                                     apiUrl, location, apiKey);
            
            String response = restTemplate.getForObject(url, String.class);
            JsonNode jsonNode = objectMapper.readTree(response);
            
            Map<String, Object> weatherData = new HashMap<>();
            weatherData.put("location", jsonNode.path("name").asText());
            weatherData.put("country", jsonNode.path("sys").path("country").asText());
            weatherData.put("temperature", jsonNode.path("main").path("temp").asDouble());
            weatherData.put("feelsLike", jsonNode.path("main").path("feels_like").asDouble());
            weatherData.put("humidity", jsonNode.path("main").path("humidity").asInt());
            weatherData.put("pressure", jsonNode.path("main").path("pressure").asInt());
            weatherData.put("windSpeed", jsonNode.path("wind").path("speed").asDouble());
            weatherData.put("windDirection", jsonNode.path("wind").path("deg").asInt());
            weatherData.put("visibility", jsonNode.path("visibility").asInt());
            weatherData.put("description", jsonNode.path("weather").get(0).path("description").asText());
            weatherData.put("main", jsonNode.path("weather").get(0).path("main").asText());
            weatherData.put("icon", jsonNode.path("weather").get(0).path("icon").asText());
            weatherData.put("timestamp", System.currentTimeMillis());
            
            return weatherData;
            
        } catch (RestClientException e) {
            System.err.println("Weather API request failed: " + e.getMessage());
            return createMockWeatherData(location);
        } catch (Exception e) {
            System.err.println("Error parsing weather data: " + e.getMessage());
            return createMockWeatherData(location);
        }
    }
    
    public Map<String, Object> getForecast(String location, int days) {
        try {
            if (apiKey == null || apiKey.isEmpty()) {
                return createMockForecastData(location, days);
            }
            
            String url = String.format("%s/forecast?q=%s&appid=%s&units=metric&cnt=%d", 
                                     apiUrl, location, apiKey, days * 8); // 8 forecasts per day (every 3 hours)
            
            String response = restTemplate.getForObject(url, String.class);
            JsonNode jsonNode = objectMapper.readTree(response);
            
            Map<String, Object> forecastData = new HashMap<>();
            forecastData.put("location", jsonNode.path("city").path("name").asText());
            forecastData.put("country", jsonNode.path("city").path("country").asText());
            forecastData.put("forecasts", jsonNode.path("list"));
            forecastData.put("timestamp", System.currentTimeMillis());
            
            return forecastData;
            
        } catch (Exception e) {
            System.err.println("Error getting forecast: " + e.getMessage());
            return createMockForecastData(location, days);
        }
    }
    
    public Map<String, Object> getWeatherForMatch(String location, long matchTimestamp) {
        Map<String, Object> result = new HashMap<>();
        
        long currentTime = System.currentTimeMillis();
        long timeDifference = matchTimestamp - currentTime;
        long hoursUntilMatch = timeDifference / (1000 * 60 * 60);
        
        if (hoursUntilMatch <= 48) {
            // For matches within 48 hours, try to get more accurate forecast
            Map<String, Object> forecast = getForecast(location, 2);
            result.put("type", "forecast");
            result.put("accuracy", "high");
            result.put("data", forecast);
        } else {
            // For matches further out, provide current weather as reference
            Map<String, Object> current = getCurrentWeather(location);
            result.put("type", "current");
            result.put("accuracy", "reference");
            result.put("data", current);
        }
        
        result.put("hoursUntilMatch", hoursUntilMatch);
        result.put("matchTimestamp", matchTimestamp);
        
        return result;
    }
    
    public boolean isWeatherSuitableForFootball(Map<String, Object> weatherData) {
        try {
            double temperature = (Double) weatherData.get("temperature");
            double windSpeed = (Double) weatherData.get("windSpeed");
            String main = (String) weatherData.get("main");
            
            // Temperature check (suitable between -5°C and 40°C)
            if (temperature < -5 || temperature > 40) {
                return false;
            }
            
            // Wind speed check (not suitable if wind speed > 15 m/s)
            if (windSpeed > 15) {
                return false;
            }
            
            // Weather condition check
            if (main != null && (main.equalsIgnoreCase("Thunderstorm") || 
                                main.equalsIgnoreCase("Extreme"))) {
                return false;
            }
            
            return true;
            
        } catch (Exception e) {
            // If we can't determine suitability, assume it's suitable
            return true;
        }
    }
    
    public String getWeatherAdvice(Map<String, Object> weatherData) {
        try {
            double temperature = (Double) weatherData.get("temperature");
            double windSpeed = (Double) weatherData.get("windSpeed");
            String main = (String) weatherData.get("main");
            String description = (String) weatherData.get("description");
            int humidity = (Integer) weatherData.get("humidity");
            
            StringBuilder advice = new StringBuilder();
            
            // Temperature advice
            if (temperature < 0) {
                advice.append("Very cold conditions - dress warmly and consider postponing. ");
            } else if (temperature < 10) {
                advice.append("Cold weather - wear layers and warm up thoroughly. ");
            } else if (temperature > 30) {
                advice.append("Hot weather - stay hydrated and take frequent breaks. ");
            } else if (temperature > 35) {
                advice.append("Very hot - consider rescheduling to avoid heat exhaustion. ");
            }
            
            // Wind advice
            if (windSpeed > 10) {
                advice.append("Strong winds may affect ball control and passing. ");
            } else if (windSpeed > 15) {
                advice.append("Very windy conditions - consider postponing for safety. ");
            }
            
            // Weather condition advice
            if (main != null) {
                switch (main.toLowerCase()) {
                    case "rain":
                        advice.append("Rain expected - bring waterproof gear and ensure good grip footwear. ");
                        break;
                    case "snow":
                        advice.append("Snow conditions - use appropriate footwear and consider indoor alternatives. ");
                        break;
                    case "thunderstorm":
                        advice.append("Thunderstorms expected - strongly recommend postponing for safety. ");
                        break;
                    case "fog":
                    case "mist":
                        advice.append("Low visibility conditions - ensure good lighting and be extra cautious. ");
                        break;
                    case "clear":
                        advice.append("Perfect weather for football! ");
                        break;
                    case "clouds":
                        advice.append("Good conditions for football - comfortable temperature and no precipitation. ");
                        break;
                }
            }
            
            // Humidity advice
            if (humidity > 80) {
                advice.append("High humidity - stay extra hydrated and take more breaks. ");
            }
            
            return advice.toString().trim();
            
        } catch (Exception e) {
            return "Weather data unavailable - check local conditions before playing.";
        }
    }
    
    private Map<String, Object> createMockWeatherData(String location) {
        Map<String, Object> mockData = new HashMap<>();
        mockData.put("location", location);
        mockData.put("country", "Unknown");
        mockData.put("temperature", 20.0);
        mockData.put("feelsLike", 22.0);
        mockData.put("humidity", 65);
        mockData.put("pressure", 1013);
        mockData.put("windSpeed", 3.5);
        mockData.put("windDirection", 180);
        mockData.put("visibility", 10000);
        mockData.put("description", "clear sky");
        mockData.put("main", "Clear");
        mockData.put("icon", "01d");
        mockData.put("timestamp", System.currentTimeMillis());
        mockData.put("mock", true);
        
        return mockData;
    }
    
    private Map<String, Object> createMockForecastData(String location, int days) {
        Map<String, Object> mockData = new HashMap<>();
        mockData.put("location", location);
        mockData.put("country", "Unknown");
        mockData.put("forecasts", new HashMap<>());
        mockData.put("timestamp", System.currentTimeMillis());
        mockData.put("mock", true);
        
        return mockData;
    }
}