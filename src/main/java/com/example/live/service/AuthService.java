package com.example.live.service;

import com.example.live.dto.AuthResponse;
import com.example.live.dto.LoginRequest;
import com.example.live.dto.ProfileResponse;
import com.example.live.dto.RegisterRequest;
import com.example.live.dto.UpdateProfileRequest;
import com.example.live.entity.UserAccount;
import com.example.live.repository.UserAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserAccountRepository repo;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse register(RegisterRequest req) {
        if (repo.existsByUsername(req.username())) {
            throw new IllegalArgumentException("username already exists");
        }
        UserAccount user = new UserAccount();
        user.setUsername(req.username());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        UserAccount saved = repo.save(user);
        return new AuthResponse(saved.getId(), saved.getUsername());
    }

    public AuthResponse login(LoginRequest req) {
        UserAccount user = repo.findByUsername(req.username())
                .orElseThrow(() -> new IllegalArgumentException("invalid credentials"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("invalid credentials");
        }
        return new AuthResponse(user.getId(), user.getUsername());
    }

    public ProfileResponse getProfile(String username) {
        UserAccount user = repo.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("user not found"));
        return new ProfileResponse(user.getUsername(), user.getDisplayName(), user.getBio(), user.getAvatarUrl());
    }

    public ProfileResponse updateProfile(UpdateProfileRequest req) {
        UserAccount user = repo.findByUsername(req.username())
                .orElseThrow(() -> new IllegalArgumentException("user not found"));
        user.setDisplayName(req.displayName());
        user.setBio(req.bio());
        user.setAvatarUrl(req.avatarUrl());
        UserAccount saved = repo.save(user);
        return new ProfileResponse(
                saved.getUsername(),
                saved.getDisplayName(),
                saved.getBio(),
                saved.getAvatarUrl()
        );
    }
}
