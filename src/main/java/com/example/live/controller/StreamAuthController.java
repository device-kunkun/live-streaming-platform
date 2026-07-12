package com.example.live.controller;

import com.example.live.entity.LiveRoom;
import com.example.live.repository.LiveRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/streams")
@RequiredArgsConstructor
public class StreamAuthController {

    private final LiveRoomRepository repo;

    @RequestMapping(value = "/preview-auth", method = {RequestMethod.GET, RequestMethod.POST})
    public ResponseEntity<String> previewAuth(@RequestParam("name") String name,
                                              @RequestParam(value = "token", required = false) String token,
                                              @RequestParam(value = "args", required = false) String args) {
        String resolvedToken = token;
        if (resolvedToken == null && args != null && !args.isBlank()) {
            for (String part : args.split("&")) {
                if (part.startsWith("token=")) {
                    resolvedToken = part.substring("token=".length());
                    break;
                }
            }
        }
        LiveRoom room = repo.findByPreviewKey(name).orElse(null);
        if (room == null || resolvedToken == null || !resolvedToken.equals(room.getPreviewAuthToken())) {
            return ResponseEntity.status(403).body("forbidden");
        }
        return ResponseEntity.ok("ok");
    }
}
