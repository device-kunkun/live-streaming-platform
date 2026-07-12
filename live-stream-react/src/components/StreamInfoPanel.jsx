import React, { useState } from 'react';

const StreamInfoPanel = ({ room }) => {
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState('');

  const copy = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      setCopied('复制失败');
    }
  };

  if (!room) return null;

  const previewServer = room.previewRtmpUrl
    ? room.previewRtmpUrl.replace(/\/[^/]+(\?.*)?$/, '')
    : '';
  const previewKeyValue = room.previewRtmpUrl
    ? room.previewRtmpUrl.split('/').pop() || room.previewKey || ''
    : room.previewKey || '';

  return (
    <div className="card stream-panel">
      {room.status !== 'ended' ? (
        <>
          <div className="panel-title">预览推流</div>
          <div className="stream-row">
            <div>
              <div className="stream-label">RTMP 地址</div>
              <div className="mono">{previewServer || '-'}</div>
            </div>
            <button
              className="btn secondary"
              onClick={() => copy('PreviewRTMP', previewServer || '')}
              disabled={!previewServer}
            >
              {copied === 'PreviewRTMP' ? '已复制' : '复制'}
            </button>
          </div>
          <div className="stream-row">
            <div>
              <div className="stream-label">预览 Key</div>
              <div className="mono">{showKey ? previewKeyValue : '••••••••••••'}</div>
            </div>
            <div className="stream-actions">
              <button className="btn secondary" onClick={() => setShowKey((v) => !v)}>
                {showKey ? '隐藏' : '显示'}
              </button>
              <button
                className="btn secondary"
                onClick={() => copy('PreviewKey', previewKeyValue || '')}
                disabled={!previewKeyValue}
              >
                {copied === 'PreviewKey' ? '已复制' : '复制'}
              </button>
            </div>
          </div>
          <div className="stream-row">
            <div>
              <div className="stream-label">预览 HLS</div>
              <div className="mono">{room.previewHlsUrl || '-'}</div>
            </div>
            <button
              className="btn secondary"
              onClick={() => copy('PreviewHLS', room.previewHlsUrl || '')}
              disabled={!room.previewHlsUrl}
            >
              {copied === 'PreviewHLS' ? '已复制' : '复制'}
            </button>
          </div>
        </>
      ) : (
        <div className="status-hint">直播已结束，预览已关闭。</div>
      )}

      <div className="panel-title" style={{ marginTop: 12 }}>公开推流</div>
      <div className="stream-row">
        <div>
          <div className="stream-label">RTMP 地址</div>
          <div className="mono">{room.rtmpUrl}</div>
        </div>
        <button className="btn secondary" onClick={() => copy('RTMP', room.rtmpUrl)}>
          {copied === 'RTMP' ? '已复制' : '复制'}
        </button>
      </div>
      <div className="stream-row">
        <div>
          <div className="stream-label">Stream Key</div>
          <div className="mono">{showKey ? room.streamKey : '••••••••••••'}</div>
        </div>
        <div className="stream-actions">
          <button className="btn secondary" onClick={() => setShowKey((v) => !v)}>
            {showKey ? '隐藏' : '显示'}
          </button>
          <button className="btn secondary" onClick={() => copy('Key', room.streamKey)}>
            {copied === 'Key' ? '已复制' : '复制'}
          </button>
        </div>
      </div>
      <div className="stream-row">
        <div>
          <div className="stream-label">HLS 播放地址</div>
          <div className="mono">{room.hlsUrl}</div>
        </div>
        <button className="btn secondary" onClick={() => copy('HLS', room.hlsUrl)}>
          {copied === 'HLS' ? '已复制' : '复制'}
        </button>
      </div>
    </div>
  );
};

export default StreamInfoPanel;
