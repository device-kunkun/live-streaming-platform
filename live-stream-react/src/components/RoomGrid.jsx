import React from 'react';
import RoomCard from './RoomCard';

const RoomGrid = ({ rooms, onSelect }) => {
  return (
    <div className="room-grid">
      {rooms.map((room) => (
        <RoomCard key={room.id} room={room} onClick={() => onSelect?.(room)} />
      ))}
    </div>
  );
};

export default RoomGrid;
