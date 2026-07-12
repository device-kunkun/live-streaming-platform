import React, { useEffect, useState, useCallback, useMemo } from 'react';
import axios from 'axios';

const RoomList = ({ selectedId, onSelect }) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastCreated, setLastCreated] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const upsertRoom = useCallback((room) => {
    if (!room?.id) return;
    setRooms((prev) => {
      const idx = prev.findIndex((r) => r.id === room.id);
      if (idx === -1) return [room, ...prev];
      const copy = [...prev];
      copy[idx] = room;
      return copy;
    });
  }, []);

  const fetchRooms = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/rooms');
      setRooms(res.data);
      if (lastCreated) {
        const match = res.data.find((r) => r.id === lastCreated.id);
        if (match) onSelect?.(match);
      } else if (!selectedId && res.data.length > 0) {
        onSelect?.(res.data[0]);
      }
    } catch (e) {
      console.error('加载直播间失败', e);
    } finally {
      setLoading(false);
    }
  }, [lastCreated, selectedId, onSelect]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  useEffect(() => {
    const handleCreated = (e) => {
      const room = e.detail;
      setLastCreated(room);
      upsertRoom(room);
      onSelect?.(room);
    };
    const handleRefresh = (e) => {
      const room = e.detail;
      if (room) {
        upsertRoom(room);
        onSelect?.(room);
      } else {
        fetchRooms();
      }
    };
    window.addEventListener('room-created', handleCreated);
    window.addEventListener('rooms-refresh', handleRefresh);
    return () => {
      window.removeEventListener('room-created', handleCreated);
      window.removeEventListener('rooms-refresh', handleRefresh);
    };
  }, [fetchRooms, onSelect, upsertRoom]);

  const memoizedRooms = useMemo(() => rooms, [rooms]);

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    await fetchRooms();
    setIsRefreshing(false);
  };

  const getBadge = (status) => {
    if (status === 'live') return { cls: 'badge-live', text: '直播中' };
    if (status === 'ended') return { cls: 'badge-ended', text: '已结束' };
    return { cls: 'badge-offline', text: '未开播' };
  };

  return (
    <div className="room-section">
      <div className="section-header">
        <h2>直播间列表</h2>
        <button onClick={handleRefresh} className="btn secondary" disabled={isRefreshing}>
          {isRefreshing ? '加载中...' : '刷新'}
        </button>
      </div>
      {loading && <p>加载中...</p>}
      <div className="room-list">
        {memoizedRooms.map((room) => {
          const badge = getBadge(room.status);
          return (
            <div
              key={room.id}
              onClick={() => onSelect?.(room)}
              className={`room-card ${selectedId === room.id ? 'active' : ''}`}
            >
              <div className="room-title">{room.title}</div>
              <div className={`badge ${badge.cls}`}>{badge.text}</div>
              <div className="room-desc">{room.description || '暂无描述'}</div>
            </div>
          );
        })}
        {rooms.length === 0 && !loading && <p>暂无直播间</p>}
      </div>
    </div>
  );
};

export default RoomList;
