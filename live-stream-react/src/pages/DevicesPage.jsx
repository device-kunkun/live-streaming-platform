import React, { useState } from 'react';
import OBSWebSocket from 'obs-websocket-js';

const DevicesPage = () => {
  const [host, setHost] = useState('ws://127.0.0.1:4455');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const testConnection = async () => {
    setStatus('');
    setBusy(true);
    const obs = new OBSWebSocket();
    try {
      const info = await obs.connect(host, password || undefined);
      setStatus(`连接成功: OBS ${info.obsWebSocketVersion}`);
      localStorage.setItem('obs_config', JSON.stringify({ host, password }));
    } catch (e) {
      setStatus(`连接失败: ${e?.message || e}`);
    } finally {
      obs.disconnect();
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>设备检测</h2>
      </div>
      <div className="card profile-card">
        <div className="panel-title">OBS WebSocket</div>
        <div className="form">
          <label>
            地址
            <input value={host} onChange={(e) => setHost(e.target.value)} />
          </label>
          <label>
            密码
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="未开启认证可留空"
            />
          </label>
          <button className="btn primary" type="button" onClick={testConnection} disabled={busy}>
            {busy ? '检测中...' : '测试连接'}
          </button>
        </div>
        {status && <div className="toast">{status}</div>}
      </div>
    </div>
  );
};

export default DevicesPage;
