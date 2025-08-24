package com.football.matchup.service;

import com.football.matchup.entity.MatchGroup;
import com.football.matchup.entity.User;
import com.football.matchup.repository.MatchGroupRepository;
import com.football.matchup.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class MatchGroupService {

    @Autowired
    private MatchGroupRepository matchGroupRepository;

    @Autowired
    private UserRepository userRepository;

    // DEPRECATED: Use getAllGroupsPaged instead for better performance
    @Deprecated
    public List<MatchGroup> getAllGroups() {
        // Limit to prevent memory issues - should migrate to paginated version
        Pageable limit = PageRequest.of(0, 500, Sort.by("createdAt").descending());
        return matchGroupRepository.findAll(limit).getContent();
    }

    // Optimized: Paginated version for better performance
    public Page<MatchGroup> getAllGroupsPaged(int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return matchGroupRepository.findAll(pageable);
    }

    // Get recent groups efficiently
    public List<MatchGroup> getRecentGroups(int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());
        return matchGroupRepository.findAll(pageable).getContent();
    }

    public Optional<MatchGroup> getGroupById(String id) {
        return matchGroupRepository.findById(id);
    }

    public List<MatchGroup> getGroupsByCreator(String creatorId) {
        return matchGroupRepository.findByCreatorIdOrderByCreatedAtDesc(creatorId);
    }

    public List<MatchGroup> getGroupsByMember(String userId) {
        return matchGroupRepository.findByMemberId(userId);
    }

    public List<MatchGroup> searchGroupsByName(String name) {
        return matchGroupRepository.findByNameContainingIgnoreCase(name);
    }

    public MatchGroup createGroup(MatchGroup group, String creatorId) {
        Optional<User> creatorOpt = userRepository.findById(creatorId);
        if (creatorOpt.isEmpty()) {
            throw new RuntimeException("Creator not found");
        }
        User creator = creatorOpt.get();
        
        group.setCreatorId(creatorId);
        group.setCreatorName(creator.getUsername());
        group.setCreatorEmail(creator.getEmail());
        group.setCreatedAt(LocalDateTime.now());
        group.setUpdatedAt(LocalDateTime.now());

        MatchGroup savedGroup = matchGroupRepository.save(group);
        
        // Add creator as member
        savedGroup.addMember(creatorId);
        return matchGroupRepository.save(savedGroup);
    }

    public MatchGroup updateGroup(String groupId, MatchGroup updatedGroup, String userId) {
        Optional<MatchGroup> groupOpt = matchGroupRepository.findById(groupId);
        if (groupOpt.isEmpty()) {
            throw new RuntimeException("Group not found");
        }
        MatchGroup group = groupOpt.get();

        // Only creator can update the group
        if (!group.getCreatorId().equals(userId)) {
            throw new RuntimeException("Only creator can update the group");
        }

        group.setName(updatedGroup.getName());
        group.setDescription(updatedGroup.getDescription());
        group.setLocation(updatedGroup.getLocation());
        group.setUpdatedAt(LocalDateTime.now());

        return matchGroupRepository.save(group);
    }

    public boolean joinGroup(String groupId, String userId) {
        Optional<MatchGroup> groupOpt = matchGroupRepository.findById(groupId);
        if (groupOpt.isEmpty()) {
            throw new RuntimeException("Group not found");
        }
        MatchGroup group = groupOpt.get();

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        if (group.getMemberIds().contains(userId)) {
            return false; // User already in group
        }

        group.addMember(userId);
        matchGroupRepository.save(group);
        return true;
    }

    public boolean leaveGroup(String groupId, String userId) {
        Optional<MatchGroup> groupOpt = matchGroupRepository.findById(groupId);
        if (groupOpt.isEmpty()) {
            throw new RuntimeException("Group not found");
        }
        MatchGroup group = groupOpt.get();

        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        // Creator cannot leave their own group
        if (group.getCreatorId().equals(userId)) {
            throw new RuntimeException("Creator cannot leave their own group");
        }

        boolean removed = group.removeMember(userId);
        if (removed) {
            matchGroupRepository.save(group);
        }

        return removed;
    }

    public void deleteGroup(String groupId, String userId) {
        Optional<MatchGroup> groupOpt = matchGroupRepository.findById(groupId);
        if (groupOpt.isEmpty()) {
            throw new RuntimeException("Group not found");
        }
        MatchGroup group = groupOpt.get();

        // Only creator can delete the group
        if (!group.getCreatorId().equals(userId)) {
            throw new RuntimeException("Only creator can delete the group");
        }

        matchGroupRepository.delete(group);
    }
}
