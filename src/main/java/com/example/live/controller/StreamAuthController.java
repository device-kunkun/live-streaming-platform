package com.example.live.controller;

import com.example.live.entity.LiveRoom;
import com.example.live.repository.LiveRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/streams")
@RequiredArgsConstructor
public class StreamAuthController {

    private final LiveRoomRepository repo;

    @PostMapping("/preview-auth")
    public ResponseEntity<String> previewAuth(@RequestParam("name") String name,
                                              @RequestParam(value = "token", required = false) String token) {
        LiveRoom room = repo.findByPreviewKey(name).orElse(null);
        if (room == null || token == null || !token.equals(room.getPreviewAuthToken())) {
            return ResponseEntity.status(403).body("forbidden");
        }
        return ResponseEntity.ok("ok");
    }
}
