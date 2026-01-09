package com.example.live.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateRoomRequest(
        @NotBlank(message = "title is required") String title,
        String description,
        String coverUrl,
        String category
) {
}
