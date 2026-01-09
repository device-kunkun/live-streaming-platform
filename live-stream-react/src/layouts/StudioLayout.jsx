import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const StudioLayout = () => {
  return (
    <div className="studio-shell">
      <div className="studio-tabs">
        <NavLink
          to="/studio"
          end
          className={({ isActive }) => `studio-tab ${isActive ? 'active' : ''}`}
        >
          工作台
        </NavLink>
        <NavLink
          to="/studio/rooms"
          end
          className={({ isActive }) => `studio-tab ${isActive ? 'active' : ''}`}
        >
          直播间管理
        </NavLink>
        <NavLink
          to="/studio/rooms/new"
          className={({ isActive }) => `studio-tab ${isActive ? 'active' : ''}`}
        >
          创建直播间
        </NavLink>
      </div>
      <div className="studio-content">
        <Outlet />
      </div>
    </div>
  );
};

export default StudioLayout;
