package com.football.matchup.controller;

import com.football.matchup.model.NewsArticle;
import com.football.matchup.service.GoalNewsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/news/goal")
public class GoalNewsController {
    private final GoalNewsService newsService;

    public GoalNewsController(GoalNewsService newsService) {
        this.newsService = newsService;
    }

    @GetMapping
    public List<NewsArticle> getNews() {
        return newsService.getArticles();
    }
}
