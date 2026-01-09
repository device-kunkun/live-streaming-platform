import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import RoomGrid from '../components/RoomGrid';

const HomePage = () => {
  const [rooms, setRooms] = useState([]);
  const [activeTab, setActiveTab] = useState('推荐');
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
        <h2>推荐直播</h2>
        <div className="tabs">
          {['推荐', '学习', '生活', '游戏'].map((tab) => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>
      {loading ? <div className="empty">加载中...</div> : null}
      {!loading && rooms.length === 0 ? <div className="empty">暂无直播</div> : null}
      <RoomGrid
        rooms={
          activeTab === '推荐'
            ? rooms
            : rooms.filter((room) => room.category === activeTab)
        }
        onSelect={(room) => navigate(`/live/${room.id}`)}
      />
    </div>
  );
};

export default HomePage;
