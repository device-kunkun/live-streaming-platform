import React, { useEffect, useState } from 'react';
import axios from 'axios';

const STORAGE_KEY = 'live_user';

const AuthPanel = ({ onAuthChange }) => {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        setUser(parsed);
        onAuthChange?.(parsed);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, [onAuthChange]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    if (!username.trim() || !password.trim()) {
      setMessage('请填写用户名和密码');
      return;
    }
    setBusy(true);
    try {
      const url = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await axios.post(url, { username, password });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data));
      setUser(res.data);
      onAuthChange?.(res.data);
      setMessage(mode === 'login' ? '登录成功' : '注册成功');
      setPassword('');
    } catch (err) {
      const data = err?.response?.data;
      let detail = '操作失败，请检查账号或服务';
      if (typeof data === 'string') {
        detail = data;
      } else if (data && typeof data === 'object') {
        detail = data.message || data.error || JSON.stringify(data);
      } else if (err?.message) {
        detail = err.message;
      }
      setMessage(detail);
    } finally {
      setBusy(false);
    }
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    onAuthChange?.(null);
  };

  return (
    <div className="card auth-card">
      <div className="auth-header">
        <h3>账号</h3>
        <div className="auth-tabs">
          <button
            className={`tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => setMode('login')}
            type="button"
          >
            登录
          </button>
          <button
            className={`tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => setMode('register')}
            type="button"
          >
            注册
          </button>
        </div>
      </div>

      {user ? (
        <div className="auth-profile">
          <div className="avatar">{user.username?.slice(0, 1)?.toUpperCase()}</div>
          <div>
            <div className="auth-name">{user.username}</div>
            <div className="auth-meta">已登录</div>
          </div>
          <button className="btn secondary" onClick={logout} type="button">
            退出
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          <label>
            用户名
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="3-32 位"
            />
          </label>
          <label>
            密码
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少 6 位"
            />
          </label>
          <button className="btn primary" disabled={busy} type="submit">
            {busy ? '处理中...' : mode === 'login' ? '登录' : '注册'}
          </button>
        </form>
      )}

      {message && <div className="toast">{message}</div>}
    </div>
  );
};

export default AuthPanel;
