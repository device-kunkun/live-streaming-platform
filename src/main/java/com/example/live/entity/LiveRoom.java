package com.example.live.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Table(name = "live_room")
@Data
public class LiveRoom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String description;
    private String category;

    @Column(unique = true, nullable = false)
    private String streamKey;

    @Column(unique = true, nullable = false)
    private String previewKey;

    @Column(columnDefinition = "LONGTEXT")
    private String previewRtmpUrl;

    @Column(columnDefinition = "LONGTEXT")
    private String previewHlsUrl;

    @Column(length = 64)
    private String previewAuthToken;

    private String status; // live/offline/ended

    private String rtmpUrl;
    private String hlsUrl;
    @Column(columnDefinition = "LONGTEXT")
    private String coverUrl;

    private LocalDateTime startedAt;
    private LocalDateTime endedAt;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    void touch() {
        this.updatedAt = LocalDateTime.now();
    }
}
