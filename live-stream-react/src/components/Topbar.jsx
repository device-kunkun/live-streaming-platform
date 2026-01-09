import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const PROFILE_KEY = 'live_profile';

const Topbar = ({ user }) => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (raw) {
      try {
        setProfile(JSON.parse(raw));
      } catch {
        localStorage.removeItem(PROFILE_KEY);
      }
    }
    const handler = (e) => setProfile(e.detail);
    window.addEventListener('profile-updated', handler);
    return () => window.removeEventListener('profile-updated', handler);
  }, []);

  const avatarUrl = profile?.avatarUrl || '/image/th.jpg';
  const name = profile?.displayName || user?.username || '访客';

  return (
    <header className="topbar">
      <div className="search">
        <input placeholder="搜索直播间 / 主播" />
      </div>
      <div className="topbar-actions">
        <button className="btn primary" onClick={() => navigate('/studio')}>
          开播
        </button>
        <button className="topbar-user" onClick={() => navigate('/settings/profile')}>
          <img
            src={avatarUrl}
            alt="avatar"
            onError={(e) => {
              e.currentTarget.src =
                'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAALCAABAAEBAREA/8QAFQABAQAAAAAAAAAAAAAAAAAAAAf/xAAVAQEBAAAAAAAAAAAAAAAAAAABAv/EABUBAQEAAAAAAAAAAAAAAAAAAAIE/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8AqgD/2Q==';
            }}
          />
          <span>{name}</span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
