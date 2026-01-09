import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuthPanel from '../components/AuthPanel';

const LoginPage = ({ onAuthChange }) => {
  const navigate = useNavigate();

  const handleAuth = (user) => {
    onAuthChange?.(user);
    if (user) {
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-shell">
        <div className="auth-hero">
          <h1>直播平台</h1>
          <p>登录后进入直播控制台，创建房间并开始推流。</p>
        </div>
        <AuthPanel onAuthChange={handleAuth} />
      </div>
    </div>
  );
};

export default LoginPage;
