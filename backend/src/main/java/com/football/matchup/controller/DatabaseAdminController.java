package com.football.matchup.controller;

import com.football.matchup.service.DatabaseOptimizationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.util.List;
import java.util.Map;

/**
 * Controller for database optimization and monitoring
 * Only accessible by administrators
 */
@RestController
@RequestMapping("/api/admin/database")
@CrossOrigin(origins = "*", maxAge = 3600)
public class DatabaseAdminController {

    @Autowired
    private DatabaseOptimizationService databaseOptimizationService;

    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getDatabaseStats() {
        Map<String, Object> stats = databaseOptimizationService.getDatabaseStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/indexes")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getIndexStats() {
        Map<String, Object> indexStats = databaseOptimizationService.getIndexStats();
        return ResponseEntity.ok(indexStats);
    }

    @PostMapping("/cleanup")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> performCleanup() {
        Map<String, Object> result = databaseOptimizationService.performCleanup();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/recommendations")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<String>> getPerformanceRecommendations() {
        List<String> recommendations = databaseOptimizationService.getPerformanceRecommendations();
        return ResponseEntity.ok(recommendations);
    }

    @GetMapping("/validate-indexes")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> validateIndexes() {
        Map<String, Object> validation = databaseOptimizationService.validateIndexes();
        return ResponseEntity.ok(validation);
    }
}
