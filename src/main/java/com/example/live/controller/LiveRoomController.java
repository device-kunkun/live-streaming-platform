package com.example.live.controller;

import com.example.live.dto.CreateRoomRequest;
import com.example.live.dto.LiveRoomResponse;
import com.example.live.entity.LiveRoom;
import com.example.live.service.LiveRoomService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin(origins = "${cors.allowed-origins}")
@RequiredArgsConstructor
public class LiveRoomController {

    private final LiveRoomService service;

    @GetMapping
    public List<LiveRoomResponse> all() {
        return service.listAll().stream().map(this::map).toList();
    }

    @GetMapping("/live")
    public List<LiveRoomResponse> live() {
        return service.listLive().stream().map(this::map).toList();
    }

    @PostMapping
    public LiveRoomResponse create(@Valid @RequestBody CreateRoomRequest req) {
        LiveRoom room = service.createWithCategory(
                req.title(),
                req.description(),
                req.coverUrl(),
                req.category()
        );
        return map(room);
    }

    @PostMapping("/{id}/start")
    public LiveRoomResponse start(@PathVariable("id") Long id) {
        return map(service.start(id));
    }

    @PostMapping("/{id}/stop")
    public LiveRoomResponse stop(@PathVariable("id") Long id) {
        return map(service.stop(id));
    }

    @PostMapping("/tag-all")
    public Map<String, Object> tagAll(@RequestParam(name = "category", required = false) String category) {
        String cat = (category == null || category.isBlank()) ? "学习" : category;
        int updated = service.tagAll(cat);
        return Map.of("updated", updated, "category", cat);
    }

    private LiveRoomResponse map(LiveRoom r) {
        return new LiveRoomResponse(
                r.getId(),
                r.getTitle(),
                r.getDescription(),
                r.getCategory(),
                r.getStatus(),
                r.getRtmpUrl(),
                r.getHlsUrl(),
                r.getStreamKey(),
                r.getPreviewRtmpUrl(),
                r.getPreviewHlsUrl(),
                r.getPreviewKey(),
                r.getCoverUrl(),
                r.getStartedAt(),
                r.getEndedAt());
    }
}
