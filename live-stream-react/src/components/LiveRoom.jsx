import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';

// HLS 播放配置：加大缓冲、启用预取和错误恢复，减少分片间卡顿
const hlsConfig = {
  lowLatencyMode: false,
  liveSyncDuration: 4,
  liveMaxLatencyDuration: 8,
  maxBufferLength: 20,
  maxMaxBufferLength: 25,
  maxBufferHole: 1,
  backBufferLength: 30,
  enableWorker: true,
  progressive: true,
  startFragPrefetch: true, // 预取下一分片
  nudgeOffset: 0.1,
  nudgeMaxRetry: 5,
  maxLiveSyncPlaybackRate: 1.5,
  fragLoadingMaxRetry: 3,
  fragLoadingRetryDelay: 800,
  fragLoadingMaxRetryTimeout: 20000,
};

// 等待 m3u8 文件生成
const waitForM3u8 = async (url) => {
  return new Promise((resolve) => {
    const timer = setInterval(async () => {
      try {
        const res = await fetch(url, { method: 'HEAD' });
        if (res.ok) {
          clearInterval(timer);
          resolve(true);
        }
      } catch (e) { }
    }, 500);
  });
};

const LiveRoom = ({ room, onStart, onStop, actionBusy }) => {
  const videoRef = useRef(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!room) return;
    const video = videoRef.current;
    if (!video) return;

    let hls;

    // ⭐ 等待 m3u8 存在再开始加载和播放
    waitForM3u8(room.hlsUrl).then(() => {
      if (Hls.isSupported()) {
        hls = new Hls(hlsConfig);
        hls.loadSource(room.hlsUrl);
        hls.attachMedia(video);
        hls.on(Hls.Events.FRAG_BUFFERED, () => {
          if (!started) {
            setStarted(true);
            video.play().catch(() => { });
          }
        });
        // fatal 错误自动恢复
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (!data.fatal || !hls) return;
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              hls.destroy();
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = room.hlsUrl;
        video.play();
      }
    });

    return () => {
      hls?.destroy();
      video.pause();
    };
  }, [room, started]);

  if (!room) {
    return (
      <div className="player-placeholder">
        <p>请选择一个直播间开始播放</p>
      </div>
    );
  }

  return (
    <div className="player-card">
      <div className="player-header">
        <h3>{room.title}</h3>
        <span className={`badge ${room.status === 'live' ? 'badge-live' : 'badge-offline'}`}>
          {room.status === 'live' ? '直播中' : '未开播'}
        </span>
      </div>

      {/* 控制直播按钮 */}
      <div style={{ display: 'flex', gap: 8, margin: '8px 0' }}>
        {room.status !== 'live' && (
          <button
            className="btn primary"
            onClick={() => onStart(room)}
            disabled={actionBusy}
          >
            {actionBusy ? '处理中...' : '开始直播'}
          </button>
        )}

        {room.status === 'live' && (
          <button
            className="btn secondary"
            onClick={() => onStop(room)}
            disabled={actionBusy}
          >
            {actionBusy ? '处理中...' : '结束直播'}
          </button>
        )}
      </div>

      {/* 视频播放器 */}
      <video ref={videoRef} controls className="player-video" preload="auto" />

      {/* 房间信息 */}
      <div className="info">
        <div>
          <strong>RTMP 推流地址：</strong>
          <span className="mono">{room.rtmpUrl}</span>
        </div>

        <div>
          <strong>HLS 播放地址：</strong>
          <span className="mono">{room.hlsUrl}</span>
        </div>

        <div>
          <strong>Stream Key：</strong>
          <span className="mono">{room.streamKey}</span>
        </div>
      </div>
    </div>
  );
};

export default LiveRoom;
