import React from 'react';
import './Skeleton.css';

const Skeleton = ({ variant = 'text', width, height, className = '' }) => {
  return (
    <div
      className={`skeleton skeleton-${variant} animate-shimmer ${className}`}
      style={{ width, height }}
    ></div>
  );
};

export default Skeleton;
