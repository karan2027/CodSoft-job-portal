import React from 'react';
import './Card.css';

const Card = ({ children, className = '', hoverEffect = true, onClick }) => {
  return (
    <div
      className={`ui-card glass shadow-premium ${hoverEffect ? 'hover-effect' : ''} ${className}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    >
      {children}
    </div>
  );
};

export default Card;
