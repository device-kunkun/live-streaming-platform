import React, { useState } from 'react';
import axios from 'axios';
import OBSWebSocket from 'obs-websocket-js';

const CreateRoomForm = ({ onCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [category, setCategory] = useState('推荐');
  const [message, setMessage] = useState('');
  const [obsHost, setObsHost] = useState('ws://127.0.0.1:4455');
  const [obsPassword, setObsPassword] = useState('');
  const [rtmpServer, setRtmpServer] = useState('rtmp://localhost/preview');
  const [autoSetObs, setAutoSetObs] = useState(false);
  const [busy, setBusy] = useState(false);

  const saveObsConfig = (serverUrl) => {
    const payload = {
      host: obsHost,
      password: obsPassword,
      rtmpServer: serverUrl || rtmpServer
    };
    localStorage.setItem('obs_config', JSON.stringify(payload));
  };

  const setObsStreamKey = async (streamKey, serverUrl, startAfter = false) => {
    const obs = new OBSWebSocket();
    try {
      await obs.connect(obsHost, obsPassword || undefined);
      await obs.call('SetStreamServiceSettings', {
        streamServiceType: 'rtmp_custom',
        streamServiceSettings: {
          server: serverUrl || rtmpServer,
          key: streamKey,
          use_auth: false
        }
      });
      saveObsConfig(serverUrl || rtmpServer);
      if (startAfter) {
        await obs.call('StartStream');
        setMessage((m) => `${m}\n已自动配置 OBS 预览推流，并开始推流`);
      } else {
        setMessage((m) => `${m}\n已自动配置 OBS 预览推流（未开始推流）`);
      }
    } catch (err) {
      const detail = err?.message || err?.code || err?.error || String(err);
      setMessage((m) => `${m}\nOBS 配置失败：${detail}`);
      console.error('OBS 配置失败', err);
    } finally {
      obs.disconnect();
    }
  };

  const getPreviewObsSettings = (room) => {
    if (!room?.previewRtmpUrl) {
      return { server: rtmpServer, key: room?.previewKey || '' };
    }
    const server = room.previewRtmpUrl.replace(/\/[^/]+(\?.*)?$/, '');
    const key = room.previewRtmpUrl.split('/').pop() || room.previewKey || '';
    return { server, key };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!title.trim()) {
      setMessage('标题必填');
      return;
    }
    setBusy(true);
    try {
      const res = await axios.post('/api/rooms', {
        title,
        description,
        coverUrl,
        category
      });
      const room = res.data;
      setMessage(`创建成功，streamKey: ${room.streamKey}`);
      window.dispatchEvent(new CustomEvent('room-created', { detail: room }));
      if (onCreated) {
        onCreated(room);
      }
      if (autoSetObs) {
        const { server, key } = getPreviewObsSettings(room);
        await setObsStreamKey(key, server, true);
      }
      setTitle('');
      setDescription('');
      setCoverUrl('');
      setCategory('推荐');
    } catch (err) {
      console.error(err);
      setMessage('创建失败，请检查后端服务');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card">
      <h3>创建直播间</h3>
      <form onSubmit={handleSubmit} className="form">
        <label>
          标题
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如：技术分享"
          />
        </label>
        <label>
          描述
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="可选"
          />
        </label>
        <label>
          封面链接
          <input
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            placeholder="http://... (可选)"
          />
        </label>
        <label>
          导入本地封面
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => setCoverUrl(reader.result);
              reader.readAsDataURL(file);
            }}
          />
        </label>
        <label>
          分类
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="推荐">推荐</option>
            <option value="学习">学习</option>
            <option value="生活">生活</option>
            <option value="游戏">游戏</option>
          </select>
        </label>

        <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: 8, marginTop: 8 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              checked={autoSetObs}
              onChange={(e) => setAutoSetObs(e.target.checked)}
            />
            创建后自动配置 OBS 预览推流（并自动开始推流）
          </label>
          {autoSetObs && (
            <>
              <label>
                OBS WebSocket 地址
                <input
                  value={obsHost}
                  onChange={(e) => setObsHost(e.target.value)}
                  placeholder="ws://127.0.0.1:4455"
                />
              </label>
              <label>
                OBS WebSocket 密码
                <input
                  type="password"
                  value={obsPassword}
                  onChange={(e) => setObsPassword(e.target.value)}
                  placeholder="OBS 中设置的密码（可为空）"
                />
              </label>
              <label>
                预览 RTMP 服务
                <input
                  value={rtmpServer}
                  onChange={(e) => setRtmpServer(e.target.value)}
                  placeholder="rtmp://localhost/preview"
                />
              </label>
            </>
          )}
        </div>

        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? '处理中...' : '创建'}
        </button>
      </form>
      {message && (
        <div className="toast" style={{ whiteSpace: 'pre-line' }}>
          {message}
        </div>
      )}
    </div>
  );
};

export default CreateRoomForm;
