package com.example.live.repository;

import com.example.live.entity.LiveRoom;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LiveRoomRepository extends JpaRepository<LiveRoom, Long> {
    List<LiveRoom> findByStatus(String status);
    boolean existsByStreamKey(String streamKey);
    Optional<LiveRoom> findByPreviewKey(String previewKey);
    Optional<LiveRoom> findByStreamKey(String streamKey);
}
