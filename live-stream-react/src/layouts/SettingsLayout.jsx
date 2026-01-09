import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const SettingsLayout = () => {
  return (
    <div className="settings-shell">
      <div className="settings-menu">
        <NavLink to="/settings/profile" className="settings-link">
          个人资料
        </NavLink>
        <NavLink to="/settings/devices" className="settings-link">
          设备检测
        </NavLink>
      </div>
      <div className="settings-content">
        <Outlet />
      </div>
    </div>
  );
};

export default SettingsLayout;
