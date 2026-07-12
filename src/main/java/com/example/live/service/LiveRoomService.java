package com.example.live.service;

import com.example.live.entity.LiveRoom;
import com.example.live.repository.LiveRoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class LiveRoomService {

    private final LiveRoomRepository repo;

    @Value("${rtmp.base.url}")
    private String rtmpBase;

    @Value("${rtmp.preview.base.url}")
    private String rtmpPreviewBase;

    @Value("${hls.base.url}")
    private String hlsBase;

    public List<LiveRoom> listAll() {
        return repo.findAll();
    }

    public List<LiveRoom> listLive() {
        return repo.findByStatus("live");
    }

    public LiveRoom create(String title, String desc, String cover) {
        String streamKey = genUniqueKey();
        String previewKey = genUniqueKey();
        String previewToken = genUniqueKey();
        LiveRoom r = new LiveRoom();
        r.setTitle(title);
        r.setDescription(desc);
        r.setCoverUrl(cover);
        r.setCategory("推荐");
        r.setStreamKey(streamKey);
        r.setPreviewKey(previewKey);
        r.setPreviewAuthToken(previewToken);
        r.setStatus("offline");
        r.setRtmpUrl(rtmpBase + "/" + streamKey);
        r.setHlsUrl(hlsBase + "/" + streamKey + ".m3u8");
        r.setPreviewRtmpUrl(rtmpPreviewBase + "/" + previewKey + "?token=" + previewToken);
        r.setPreviewHlsUrl(hlsBase + "/preview/" + previewKey + ".m3u8?token=" + previewToken);
        return repo.save(r);
    }

    public LiveRoom createWithCategory(String title, String desc, String cover, String category) {
        LiveRoom r = create(title, desc, cover);
        if (category != null && !category.isBlank()) {
            r.setCategory(category);
            return repo.save(r);
        }
        return r;
    }

    public int tagAll(String category) {
        List<LiveRoom> rooms = repo.findAll();
        if (rooms.isEmpty()) {
            return 0;
        }
        for (LiveRoom room : rooms) {
            room.setCategory(category);
        }
        repo.saveAll(rooms);
        return rooms.size();
    }

    public LiveRoom start(Long id) {
        LiveRoom r = repo.findById(id).orElseThrow();
        if ("ended".equals(r.getStatus())) {
            throw new IllegalArgumentException("直播已结束，无法再次开播");
        }
        r.setStatus("live");
        r.setStartedAt(LocalDateTime.now());
        r.setEndedAt(null);
        return repo.save(r);
    }

    public LiveRoom stop(Long id) {
        LiveRoom r = repo.findById(id).orElseThrow();
        r.setStatus("ended");
        r.setEndedAt(LocalDateTime.now());
        return repo.save(r);
    }

    private String genUniqueKey() {
        String key;
        do {
            key = UUID.randomUUID().toString().replace("-", "").substring(0, 16);
        } while (repo.existsByStreamKey(key));
        return key;
    }
}
