
package com.football.matchup.service;

import com.football.matchup.dto.ChangePasswordRequest;
import com.football.matchup.dto.UserProfileRequest;
import com.football.matchup.entity.User;
import com.football.matchup.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {
    // Public user search by username (case-insensitive)
    public Optional<User> searchUserByUsername(String username) {
        if (username == null || username.trim().isEmpty()) return Optional.empty();
        return userRepository.findByUsername(username);
    }

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder encoder;

    public Optional<User> getUserById(String id) {
        return userRepository.findById(id);
    }

    public User updateUserProfile(String userId, UserProfileRequest profileRequest) {
        Optional<User> userOptional = userRepository.findById(userId);
        if (userOptional.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        User user = userOptional.get();
        
        // Check if email is already taken by another user
        if (!user.getEmail().equals(profileRequest.getEmail())) {
            if (userRepository.existsByEmail(profileRequest.getEmail())) {
                throw new RuntimeException("Email is already taken!");
            }
        }

        // Update user fields
        user.setFirstName(profileRequest.getFirstName());
        user.setLastName(profileRequest.getLastName());
        user.setEmail(profileRequest.getEmail());
        user.setPhoneNumber(profileRequest.getPhone());
        user.setBio(profileRequest.getBio());
        user.setLocation(profileRequest.getLocation());
        user.setProfileImage(profileRequest.getProfileImage());

        return userRepository.save(user);
    }

    public void changePassword(String userId, ChangePasswordRequest passwordRequest) {
        Optional<User> userOptional = userRepository.findById(userId);
        if (userOptional.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        User user = userOptional.get();

        // Check if current password is correct
        if (!encoder.matches(passwordRequest.getCurrentPassword(), user.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        // Check if new password and confirm password match
        if (!passwordRequest.getNewPassword().equals(passwordRequest.getConfirmPassword())) {
            throw new RuntimeException("New password and confirm password do not match");
        }

        // Check if new password is different from current password
        if (encoder.matches(passwordRequest.getNewPassword(), user.getPassword())) {
            throw new RuntimeException("New password must be different from current password");
        }

        // Update password
        user.setPassword(encoder.encode(passwordRequest.getNewPassword()));
        userRepository.save(user);
    }

    public void deleteUser(String userId) {
        Optional<User> userOptional = userRepository.findById(userId);
        if (userOptional.isEmpty()) {
            throw new RuntimeException("User not found");
        }

        userRepository.deleteById(userId);
    }
}
