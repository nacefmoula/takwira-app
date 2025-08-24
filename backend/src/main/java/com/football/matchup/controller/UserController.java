
package com.football.matchup.controller;
import org.springframework.web.bind.annotation.RequestParam;

import com.football.matchup.dto.GenericMessageResponse;
import com.football.matchup.dto.UserProfileRequest;
import com.football.matchup.dto.ChangePasswordRequest;
import com.football.matchup.entity.User;
import com.football.matchup.security.UserPrincipal;
import com.football.matchup.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:4201"}, maxAge = 3600)
public class UserController {
    // Public user search endpoint for team member addition
    @GetMapping("/search")
    public ResponseEntity<?> searchUserByUsername(@RequestParam String username) {
        // Find user by username (case-insensitive)
        return userService.searchUserByUsername(username)
                .map(user -> ResponseEntity.ok(user))
                .orElse(ResponseEntity.notFound().build());
    }

    @Autowired
    private UserService userService;

    @GetMapping("/profile")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<User> getUserProfile(@AuthenticationPrincipal UserPrincipal currentUser) {
        return userService.getUserById(currentUser.getId())
                .map(user -> ResponseEntity.ok(user))
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> updateUserProfile(@Valid @RequestBody UserProfileRequest profileRequest,
                                              @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            User updatedUser = userService.updateUserProfile(currentUser.getId(), profileRequest);
            return ResponseEntity.ok(updatedUser);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/change-password")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordRequest passwordRequest,
                                           @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            userService.changePassword(currentUser.getId(), passwordRequest);
            return ResponseEntity.ok(new GenericMessageResponse("Password changed successfully!"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @DeleteMapping("/profile")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> deleteUserAccount(@AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            userService.deleteUser(currentUser.getId());
            return ResponseEntity.ok(new GenericMessageResponse("Account deleted successfully!"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }
}
