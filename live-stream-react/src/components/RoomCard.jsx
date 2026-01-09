import React from 'react';

const RoomCard = ({ room, onClick }) => {
  const isLive = room.status === 'live';
  return (
    <div className="room-card-grid" onClick={onClick} role="button" tabIndex={0}>
      <div className="room-cover">
        {room.coverUrl ? (
          <img src={room.coverUrl} alt={room.title} />
        ) : (
          <div className="room-cover-fallback">
            <span>LIVE</span>
          </div>
        )}
        <div className={`room-live-tag ${isLive ? 'live' : 'offline'}`}>
          {isLive ? 'LIVE' : 'OFFLINE'}
        </div>
      </div>
      <div className="room-card-body">
        <div className="room-card-title">{room.title}</div>
        <div className="room-card-meta">{room.category || '推荐'}</div>
        <div className="room-card-meta">{room.description || '暂无描述'}</div>
      </div>
    </div>
  );
};

export default RoomCard;
