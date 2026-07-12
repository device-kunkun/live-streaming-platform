import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import OBSWebSocket from 'obs-websocket-js';
import Player from '../components/Player';
import StreamInfoPanel from '../components/StreamInfoPanel';

const StudioRoomConsolePage = () => {
  const { roomId } = useParams();
  const [room, setRoom] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const fetchRoom = async () => {
    try {
      const res = await axios.get('/api/rooms');
      const found = res.data.find((r) => String(r.id) === String(roomId));
      setRoom(found || null);
    } catch (e) {
      console.error('加载直播间失败', e);
    }
  };

  useEffect(() => {
    fetchRoom();
  }, [roomId]);

  const getObsConfig = () => {
    const raw = localStorage.getItem('obs_config');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      localStorage.removeItem('obs_config');
      return null;
    }
  };

  const switchObsToLive = async () => {
    const cfg = getObsConfig();
    if (!cfg?.host) {
      setNotice('未配置 OBS 连接信息，请先到设置 → 设备检测保存配置');
      return false;
    }
    const obs = new OBSWebSocket();
    try {
      await obs.connect(cfg.host, cfg.password || undefined);
      try {
        const status = await obs.call('GetStreamStatus');
        if (status?.outputActive) {
          await obs.call('StopStream');
          for (let i = 0; i < 10; i += 1) {
            await new Promise((r) => setTimeout(r, 300));
            const s = await obs.call('GetStreamStatus');
            if (!s?.outputActive) break;
          }
        }
      } catch {}
      await obs.call('SetStreamServiceSettings', {
        streamServiceType: 'rtmp_custom',
        streamServiceSettings: {
          server: 'rtmp://localhost/live',
          key: room.streamKey,
          use_auth: false
        }
      });
      await obs.call('StartStream');
      return true;
    } catch (e) {
      setNotice(`OBS 切换失败：${e?.message || e}`);
      return false;
    } finally {
      obs.disconnect();
    }
  };

  const stopObsStream = async () => {
    const cfg = getObsConfig();
    if (!cfg?.host) {
      return;
    }
    const obs = new OBSWebSocket();
    try {
      await obs.connect(cfg.host, cfg.password || undefined);
      await obs.call('StopStream');
    } catch (e) {
      console.warn('OBS 停止失败', e);
    } finally {
      obs.disconnect();
    }
  };

  const updateStatus = async (action) => {
    if (!room?.id) return;
    setBusy(true);
    try {
      if (action === 'start') {
        const ok = await switchObsToLive();
        if (!ok) return;
      }
      if (action === 'stop') {
        await stopObsStream();
      }
      const res = await axios.post(`/api/rooms/${room.id}/${action}`);
      setRoom(res.data);
    } catch (e) {
      console.error('更新直播状态失败', e);
    } finally {
      setBusy(false);
    }
  };

  if (!room) {
    return <div className="empty">直播间不存在</div>;
  }

  const statusClass = room.status === 'live' ? 'live' : room.status === 'ended' ? 'ended' : 'offline';
  const statusLabel = room.status === 'live' ? '直播中' : room.status === 'ended' ? '已结束' : '未开播';
  const statusHint =
    room.status === 'ended'
      ? '直播已结束，预览已关闭。'
      : '未开播也可推流预览，检测到 HLS 后将自动显示画面。';

  return (
    <div className="studio-console">
      <div className="card status-card">
        <div>
          <div className="panel-title">直播状态</div>
          <div className="status-line">
            <span className={`status-badge ${statusClass}`}>{statusLabel}</span>
            <span className="muted">房间：{room.title}</span>
          </div>
          <div className="status-hint">{statusHint}</div>
        </div>
        <div className="status-actions">
          {room.status === 'live' ? (
            <button className="btn secondary" onClick={() => updateStatus('stop')} disabled={busy}>
              {busy ? '处理中...' : '结束直播'}
            </button>
          ) : room.status === 'ended' ? (
            <button className="btn secondary" disabled>
              已结束
            </button>
          ) : (
            <button className="btn primary" onClick={() => updateStatus('start')} disabled={busy}>
              {busy ? '处理中...' : '开始直播'}
            </button>
          )}
        </div>
      </div>

      <div className="studio-grid">
        <div className="card">
          <div className="panel-title">{room.status === 'live' ? '直播画面' : '预览'}</div>
          {room.status === 'ended' ? (
            <div className="empty">直播已结束</div>
          ) : room.status === 'live' ? (
            <Player url={room.hlsUrl} />
          ) : (
            <Player url={room.previewHlsUrl || room.hlsUrl} />
          )}
          {notice && <div className="toast">{notice}</div>}
        </div>
        <StreamInfoPanel room={room} />
      </div>
    </div>
  );
};

export default StudioRoomConsolePage;
