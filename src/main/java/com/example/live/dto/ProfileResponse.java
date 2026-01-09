package com.example.live.dto;

public record ProfileResponse(
        String username,
        String displayName,
        String bio,
        String avatarUrl
) {
}
