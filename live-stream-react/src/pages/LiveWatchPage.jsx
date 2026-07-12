import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import Player from '../components/Player';
import ChatPanel from '../components/ChatPanel';

const LiveWatchPage = () => {
  const { roomId } = useParams();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRoom = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/api/rooms');
        const found = res.data.find((r) => String(r.id) === String(roomId));
        setRoom(found || null);
      } catch (e) {
        console.error('加载直播间失败', e);
      } finally {
        setLoading(false);
      }
    };
    fetchRoom();
  }, [roomId]);

  if (loading) {
    return <div className="empty">加载中...</div>;
  }

  if (!room) {
    return <div className="empty">直播间不存在</div>;
  }

  const statusClass = room.status === 'live' ? 'live' : room.status === 'ended' ? 'ended' : 'offline';
  const statusLabel = room.status === 'live' ? 'LIVE' : room.status === 'ended' ? 'ENDED' : 'OFFLINE';
  const statusText = room.status === 'live' ? '直播中' : room.status === 'ended' ? '已结束' : '未开播';

  return (
    <div className="live-watch">
      <div className="live-player">
        <div className="live-header">
          <div>
            <h2>{room.title}</h2>
            <div className="muted">{room.description || '暂无简介'}</div>
          </div>
          <div className={`room-live-tag ${statusClass}`}>{statusLabel}</div>
        </div>
        {room.status === 'live' ? (
          <Player url={room.hlsUrl} />
        ) : (
          <div className="empty">{room.status === 'ended' ? '直播已结束' : '主播暂未开播'}</div>
        )}
        <div className="live-meta">
          <div>开播状态：{statusText}</div>
          <div>HLS：{room.hlsUrl}</div>
        </div>
      </div>
      <ChatPanel />
    </div>
  );
};

export default LiveWatchPage;
