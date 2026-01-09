import React, { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './layouts/AppLayout';
import StudioLayout from './layouts/StudioLayout';
import HomePage from './pages/HomePage';
import LiveListPage from './pages/LiveListPage';
import LiveWatchPage from './pages/LiveWatchPage';
import StudioHomePage from './pages/StudioHomePage';
import StudioRoomsPage from './pages/StudioRoomsPage';
import StudioRoomCreatePage from './pages/StudioRoomCreatePage';
import StudioRoomConsolePage from './pages/StudioRoomConsolePage';
import ProfilePage from './pages/ProfilePage';
import DevicesPage from './pages/DevicesPage';
import LoginPage from './pages/LoginPage';
import SettingsLayout from './layouts/SettingsLayout';

const STORAGE_KEY = 'live_user';

function App() {
  const [user, setUser] = useState(null);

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

  return (
    <Routes>
      <Route path="/login" element={<LoginPage onAuthChange={setUser} />} />
      <Route
        path="/"
        element={user ? <AppLayout /> : <Navigate to="/login" replace />}
      >
        <Route index element={<HomePage />} />
        <Route path="live" element={<LiveListPage />} />
        <Route path="live/:roomId" element={<LiveWatchPage />} />
        <Route path="studio" element={<StudioLayout />}>
          <Route index element={<StudioHomePage />} />
          <Route path="rooms" element={<StudioRoomsPage />} />
          <Route path="rooms/new" element={<StudioRoomCreatePage />} />
          <Route path="rooms/:roomId" element={<StudioRoomConsolePage />} />
        </Route>
        <Route path="settings" element={<SettingsLayout />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="devices" element={<DevicesPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
}

export default App;
