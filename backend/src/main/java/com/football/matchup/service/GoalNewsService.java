package com.football.matchup.service;

import com.football.matchup.model.NewsArticle;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import org.w3c.dom.*;
import org.xml.sax.InputSource;
import jakarta.annotation.PostConstruct;
import javax.xml.parsers.DocumentBuilderFactory;
import java.io.StringReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class GoalNewsService {
    private static final String RSS_URL = "https://rss.app/feeds/v1.1/roynEEbmuf6NdM3p.json";
    private List<NewsArticle> cachedArticles = new ArrayList<>();

    @PostConstruct
    @Scheduled(fixedRate = 5 * 60 * 1000)
    public void fetchAndCacheNews() {
        try {
            URL url = new URL(RSS_URL);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestProperty("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36");
            conn.setRequestProperty("Accept", "application/json, text/json, */*");
            conn.connect();
            int responseCode = conn.getResponseCode();
            System.out.println("Bleacher Report RSS HTTP response code: " + responseCode);
            if (responseCode != 200) {
                try (Scanner errScanner = new Scanner(conn.getErrorStream(), "UTF-8")) {
                    String errMsg = errScanner.useDelimiter("\\A").hasNext() ? errScanner.next() : "";
                    System.out.println("Bleacher Report RSS error stream: " + errMsg);
                }
                throw new RuntimeException("Failed to fetch RSS feed, HTTP code: " + responseCode);
            }
            String json;
            try (Scanner scanner = new Scanner(conn.getInputStream(), "UTF-8")) {
                json = scanner.useDelimiter("\\A").next();
            }
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(json);
            List<NewsArticle> articles = new ArrayList<>();
            if (root.has("items")) {
                for (JsonNode item : root.get("items")) {
                    NewsArticle article = new NewsArticle();
                    article.setTitle(item.path("title").asText(""));
                    article.setDescription(item.path("description").asText(""));
                    article.setLink(item.path("link").asText(""));
                    article.setPubDate(item.path("pubDate").asText(""));
                    // Try to extract image URL from 'image' or 'enclosure' or 'media:content' fields
                    String imageUrl = null;
                    if (item.has("image")) {
                        imageUrl = item.path("image").asText("");
                    } else if (item.has("enclosure") && item.path("enclosure").has("url")) {
                        imageUrl = item.path("enclosure").path("url").asText("");
                    } else if (item.has("media:content") && item.path("media:content").has("url")) {
                        imageUrl = item.path("media:content").path("url").asText("");
                    }
                    article.setImageUrl(imageUrl);
                    articles.add(article);
                }
            }
            cachedArticles = articles;
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public List<NewsArticle> getArticles() {
        return cachedArticles;
    }

    // Not needed for JSON parsing
}
