import React from 'react';
import Card from '../ui/Card';
import './StatsCard.css';

const StatsCard = ({ title, value, icon, trend, trendType = 'up' }) => {
  return (
    <Card hoverEffect={true} className="stats-card-item">
      <div className="stats-card-content">
        <div className="stats-info">
          <span className="stats-title">{title}</span>
          <h2 className="stats-value">{value}</h2>
          {trend && (
            <span className={`stats-trend trend-${trendType}`}>
              {trend}
            </span>
          )}
        </div>
        <div className="stats-icon-wrapper">
          {icon}
        </div>
      </div>
    </Card>
  );
};

export default StatsCard;
