import React from 'react';
import { FiAlertCircle, FiCheckCircle, FiInfo, FiTrash2, FiExternalLink } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import './NotificationCard.css';

const NotificationCard = ({ notification, onRead, onDelete }) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'application_status':
        return <FiCheckCircle className="noti-icon icon-status" />;
      case 'job_alert':
        return <FiInfo className="noti-icon icon-alert" />;
      case 'system':
      default:
        return <FiAlertCircle className="noti-icon icon-system" />;
    }
  };

  return (
    <Card hoverEffect={false} className={`notification-card ${!notification.isRead ? 'unread' : ''}`}>
      <div className="notification-card-body">
        <div className="notification-details">
          {getIcon()}
          <div className="notification-text">
            <h4>{notification.title}</h4>
            <p>{notification.message}</p>
            <span className="notification-time">
              {new Date(notification.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
        
        <div className="notification-actions">
          {notification.relativeUrl && (
            <Link to={notification.relativeUrl} className="noti-action-btn action-view" title="View details">
              <FiExternalLink />
            </Link>
          )}
          {!notification.isRead && (
            <button className="noti-action-btn action-read" onClick={() => onRead(notification._id)} title="Mark as read">
              Mark Read
            </button>
          )}
          <button className="noti-action-btn action-delete" onClick={() => onDelete(notification._id)} title="Delete notification">
            <FiTrash2 />
          </button>
        </div>
      </div>
    </Card>
  );
};

export default NotificationCard;
