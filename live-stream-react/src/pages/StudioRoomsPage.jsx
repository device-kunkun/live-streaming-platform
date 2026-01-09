import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import RoomGrid from '../components/RoomGrid';

const StudioRoomsPage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      try {
        const res = await axios.get('/api/rooms');
        setRooms(res.data);
      } catch (e) {
        console.error('加载直播间失败', e);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <h2>我的直播间</h2>
      </div>
      {loading ? <div className="empty">加载中...</div> : null}
      {!loading && rooms.length === 0 ? <div className="empty">还没有直播间</div> : null}
      <RoomGrid rooms={rooms} onSelect={(room) => navigate(`/studio/rooms/${room.id}`)} />
    </div>
  );
};

export default StudioRoomsPage;
