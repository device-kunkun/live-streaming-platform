package com.example.live.dto;

import jakarta.validation.constraints.NotBlank;

public record UpdateProfileRequest(
        @NotBlank(message = "username is required") String username,
        String displayName,
        String bio,
        String avatarUrl
) {
}
