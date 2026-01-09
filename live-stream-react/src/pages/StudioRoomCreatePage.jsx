import React from 'react';
import { useNavigate } from 'react-router-dom';
import CreateRoomForm from '../components/CreateRoomForm';

const StudioRoomCreatePage = () => {
  const navigate = useNavigate();

  const handleCreated = (room) => {
    if (room?.id) {
      navigate(`/studio/rooms/${room.id}`, { replace: true });
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>创建直播间</h2>
      </div>
      <CreateRoomForm onCreated={handleCreated} />
    </div>
  );
};

export default StudioRoomCreatePage;
