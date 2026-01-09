import React from 'react';
import { useNavigate } from 'react-router-dom';

const StudioHomePage = () => {
  const navigate = useNavigate();
  return (
    <div className="page">
      <div className="page-header">
        <h2>主播工作台</h2>
        <button className="btn primary" onClick={() => navigate('/studio/rooms/new')}>
          创建直播间
        </button>
      </div>
      <div className="empty">
        在这里管理直播间、开播状态与推流信息。
      </div>
    </div>
  );
};

export default StudioHomePage;
