package com.example.live.dto;

import java.time.LocalDateTime;

public record LiveRoomResponse(
        Long id,
        String title,
        String description,
        String category,
        String status,
        String rtmpUrl,
        String hlsUrl,
        String streamKey,
        String previewRtmpUrl,
        String previewHlsUrl,
        String previewKey,
        String coverUrl,
        LocalDateTime startedAt,
        LocalDateTime endedAt
) {
}
