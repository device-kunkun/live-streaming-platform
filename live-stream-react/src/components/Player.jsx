import React, { useEffect, useRef } from 'react';
import Hls from 'hls.js';

const hlsConfig = {
  lowLatencyMode: true,
  liveSyncDuration: 4,
  liveMaxLatencyDuration: 8,
  maxBufferLength: 20,
  maxMaxBufferLength: 25,
  maxBufferHole: 1,
  backBufferLength: 30,
  enableWorker: true,
  progressive: true,
  startFragPrefetch: true,
  nudgeOffset: 0.1,
  nudgeMaxRetry: 5,
  maxLiveSyncPlaybackRate: 1.5,
  fragLoadingMaxRetry: 3,
  fragLoadingRetryDelay: 800,
  fragLoadingMaxRetryTimeout: 20000
};

const Player = ({ url }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (!url) return;
    const video = videoRef.current;
    if (!video) return;

    let hls;
    let started = false;
    if (Hls.isSupported()) {
      hls = new Hls(hlsConfig);
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.FRAG_BUFFERED, () => {
        if (!started) {
          started = true;
          video.play();
        }
      });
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
      video.src = url;
      video.play();
    }

    return () => {
      if (hls) hls.destroy();
      if (video) video.pause();
    };
  }, [url]);

  return <video ref={videoRef} controls className="player-video" preload="auto" />;
};

export default Player;
