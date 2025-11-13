import React from 'react';
import { FaUser } from 'react-icons/fa';
import './PlaceholderAvatar.css';

const PlaceholderAvatar = ({ name, size = 100, className = '' }) => {
  const initials = name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2) || '?';

  return (
    <div 
      className={`placeholder-avatar ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials}
    </div>
  );
};

export default PlaceholderAvatar;

