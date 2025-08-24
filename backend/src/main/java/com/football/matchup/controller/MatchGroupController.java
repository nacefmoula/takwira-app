package com.football.matchup.controller;

import com.football.matchup.dto.GenericMessageResponse;
import com.football.matchup.entity.MatchGroup;
import com.football.matchup.security.UserPrincipal;
import com.football.matchup.service.MatchGroupService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@CrossOrigin(origins = {"http://localhost:4200", "http://localhost:4201"}, maxAge = 3600)
@RestController
@RequestMapping("/api/groups")
public class MatchGroupController {

    @Autowired
    private MatchGroupService matchGroupService;

    @GetMapping("/public")
    public ResponseEntity<List<MatchGroup>> getAllGroups(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        Page<MatchGroup> groupPage = matchGroupService.getAllGroupsPaged(page, size);
        return ResponseEntity.ok(groupPage.getContent());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<MatchGroup> getGroupById(@PathVariable String id) {
        return matchGroupService.getGroupById(id)
                .map(group -> ResponseEntity.ok(group))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/my-groups")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<MatchGroup>> getMyGroups(@AuthenticationPrincipal UserPrincipal currentUser) {
        List<MatchGroup> groups = matchGroupService.getGroupsByMember(currentUser.getId());
        return ResponseEntity.ok(groups);
    }

    @GetMapping("/created")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<MatchGroup>> getCreatedGroups(@AuthenticationPrincipal UserPrincipal currentUser) {
        List<MatchGroup> groups = matchGroupService.getGroupsByCreator(currentUser.getId());
        return ResponseEntity.ok(groups);
    }

    @GetMapping("/search")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<MatchGroup>> searchGroups(@RequestParam String name) {
        List<MatchGroup> groups = matchGroupService.searchGroupsByName(name);
        return ResponseEntity.ok(groups);
    }

    @PostMapping("/create")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> createGroup(@Valid @RequestBody MatchGroupRequest groupRequest,
                                        @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            MatchGroup group = new MatchGroup();
            group.setName(groupRequest.getName());
            group.setDescription(groupRequest.getDescription());
            group.setLocation(groupRequest.getLocation());

            MatchGroup createdGroup = matchGroupService.createGroup(group, currentUser.getId());
            return ResponseEntity.ok(createdGroup);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> updateGroup(@PathVariable String id,
                                        @Valid @RequestBody MatchGroupRequest groupRequest,
                                        @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            MatchGroup group = new MatchGroup();
            group.setName(groupRequest.getName());
            group.setDescription(groupRequest.getDescription());
            group.setLocation(groupRequest.getLocation());

            MatchGroup updatedGroup = matchGroupService.updateGroup(id, group, currentUser.getId());
            return ResponseEntity.ok(updatedGroup);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/join")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> joinGroup(@PathVariable String id,
                                      @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            boolean joined = matchGroupService.joinGroup(id, currentUser.getId());
            if (joined) {
                return ResponseEntity.ok(new GenericMessageResponse("Successfully joined the group!"));
            } else {
                return ResponseEntity.badRequest().body(new GenericMessageResponse("Already a member of this group"));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @PostMapping("/{id}/leave")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> leaveGroup(@PathVariable String id,
                                       @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            boolean left = matchGroupService.leaveGroup(id, currentUser.getId());
            if (left) {
                return ResponseEntity.ok(new GenericMessageResponse("Successfully left the group!"));
            } else {
                return ResponseEntity.badRequest().body(new GenericMessageResponse("Failed to leave the group"));
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<?> deleteGroup(@PathVariable String id,
                                        @AuthenticationPrincipal UserPrincipal currentUser) {
        try {
            matchGroupService.deleteGroup(id, currentUser.getId());
            return ResponseEntity.ok(new GenericMessageResponse("Group deleted successfully!"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new GenericMessageResponse("Error: " + e.getMessage()));
        }
    }

    // Inner class for request DTO
    public static class MatchGroupRequest {
        private String name;
        private String description;
        private String location;

        // Getters and Setters
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public String getLocation() { return location; }
        public void setLocation(String location) { this.location = location; }
    }
}
