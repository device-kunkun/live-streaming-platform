import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import RoomList from '../components/RoomList';
import CreateRoomForm from '../components/CreateRoomForm';
import LiveRoom from '../components/LiveRoom';

const STORAGE_KEY = 'live_user';
const FALLBACK_AVATAR =
  'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAALCAABAAEBAREA/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAVAQEBAAAAAAAAAAAAAAAAAAABAv/EABUBAQEAAAAAAAAAAAAAAAAAAAIE/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AqgD/2Q==';

function LivePage() {
  const [selected, setSelected] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    navigate('/login', { replace: true });
  };

  const updateStatus = async (action) => {
    if (!selected?.id) return;
    setActionBusy(true);
    try {
      const res = await axios.post(`/api/rooms/${selected.id}/${action}`);
      const updated = res.data;
      setSelected(updated);
      window.dispatchEvent(new CustomEvent('rooms-refresh', { detail: updated }));
    } catch (e) {
      console.error(`更新直播状态失败: ${action}`, e);
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="app">
      <header className="header header-bar">
        <div>
          <h1>本地直播间</h1>
          <p>创建房间、开播、并实时观看直播流</p>
        </div>
        {user && (
          <div className="header-user">
            <img
              src="/image/th.jpg"
              alt="avatar"
              className="header-avatar"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_AVATAR;
              }}
            />
            <div className="header-user-text">
              <div className="header-user-name">{user.username}</div>
              <button className="btn secondary" onClick={handleLogout} type="button">
                退出
              </button>
            </div>
          </div>
        )}
      </header>
      <main className="layout">
        <section className="left-panel">
          <CreateRoomForm />
          <RoomList selectedId={selected?.id} onSelect={setSelected} />
        </section>
        <section className="right-panel">
          <LiveRoom
            room={selected}
            onStart={() => updateStatus('start')}
            onStop={() => updateStatus('stop')}
            actionBusy={actionBusy}
          />
        </section>
      </main>
    </div>
  );
}

export default LivePage;
