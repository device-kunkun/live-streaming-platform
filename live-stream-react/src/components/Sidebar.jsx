import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-dot" />
        <div>
          <div className="brand-title">Live</div>
          <div className="brand-sub">Streaming</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/" end className="nav-item">
          广场
        </NavLink>
        <NavLink to="/live" className="nav-item">
          直播中
        </NavLink>
        <NavLink to="/studio" className="nav-item">
          Studio
        </NavLink>
        <NavLink to="/settings/profile" className="nav-item">
          设置
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
