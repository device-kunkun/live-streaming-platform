import React, { useEffect, useState } from 'react';
import axios from 'axios';

const PROFILE_KEY = 'live_profile';
const USER_KEY = 'live_user';

const ProfilePage = () => {
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('/image/th.jpg');
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const rawUser = localStorage.getItem(USER_KEY);
    if (rawUser) {
      try {
        setUser(JSON.parse(rawUser));
      } catch {
        localStorage.removeItem(USER_KEY);
      }
    }
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.username) return;
      try {
        const res = await axios.get('/api/auth/profile', { params: { username: user.username } });
        setDisplayName(res.data.displayName || user.username);
        setBio(res.data.bio || '');
        setAvatarUrl(res.data.avatarUrl || '/image/th.jpg');
        localStorage.setItem(PROFILE_KEY, JSON.stringify(res.data));
      } catch {
        const raw = localStorage.getItem(PROFILE_KEY);
        if (raw) {
          try {
            const parsed = JSON.parse(raw);
            setDisplayName(parsed.displayName || user.username);
            setBio(parsed.bio || '');
            setAvatarUrl(parsed.avatarUrl || '/image/th.jpg');
          } catch {
            localStorage.removeItem(PROFILE_KEY);
          }
        }
      }
    };
    loadProfile();
  }, [user]);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user?.username) {
      setMessage('未登录');
      return;
    }
    try {
      const payload = {
        username: user.username,
        displayName: displayName || user.username,
        bio,
        avatarUrl
      };
      const res = await axios.post('/api/auth/profile', payload);
      localStorage.setItem(PROFILE_KEY, JSON.stringify(res.data));
      setMessage('已保存');
      window.dispatchEvent(new CustomEvent('profile-updated', { detail: res.data }));
      setTimeout(() => setMessage(''), 1500);
    } catch (err) {
      const data = err?.response?.data;
      let detail = '保存失败';
      if (typeof data === 'string') {
        detail = data;
      } else if (data && typeof data === 'object') {
        detail = data.message || data.error || JSON.stringify(data);
      } else if (err?.message) {
        detail = err.message;
      }
      setMessage(detail);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>个人资料</h2>
      </div>
      <div className="card profile-card">
        <div className="profile-preview">
          <img src={avatarUrl} alt="avatar" />
          <div>
            <div className="profile-name">{displayName || '未设置昵称'}</div>
            <div className="profile-bio">{bio || '暂无简介'}</div>
          </div>
        </div>
        <form className="form" onSubmit={handleSave}>
          <label>
            昵称
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="请输入昵称"
            />
          </label>
          <label>
            导入头像
            <input type="file" accept="image/*" onChange={handleFile} />
          </label>
          <label>
            简介
            <input
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="一句话介绍自己"
            />
          </label>
          <button className="btn primary" type="submit">保存</button>
        </form>
        {message && <div className="toast">{message}</div>}
      </div>
    </div>
  );
};

export default ProfilePage;
