import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';
import { FiSun, FiMoon, FiMenu, FiX, FiBell, FiUser, FiLogOut } from 'react-icons/fi';
import api from '../../services/api';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications, setNotifications } = useSocket();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const navigate = useNavigate();

  // Load initial notifications on mount
  useEffect(() => {
    if (isAuthenticated) {
      const fetchNotis = async () => {
        try {
          const res = await api.get('/notifications');
          if (res.data && res.data.success) {
            setNotifications(res.data.notifications);
          }
        } catch (err) {
          console.error('Failed to load notifications:', err.message);
        }
      };
      fetchNotis();
    }
  }, [isAuthenticated, setNotifications]);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    navigate('/');
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <nav className="navbar glass shadow-premium">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo gradient-text">
          JobBoard<span>Pro</span>
        </Link>

        {/* Desktop Menu */}
        <div className="navbar-desktop">
          <Link to="/jobs" className="nav-link">Find Jobs</Link>
          <Link to="/about" className="nav-link">About</Link>
          <Link to="/contact" className="nav-link">Contact</Link>

          {isAuthenticated ? (
            <>
              {/* Dashboard redirects based on role */}
              {user.role === 'seeker' && <Link to="/dashboard/seeker" className="nav-link">Dashboard</Link>}
              {user.role === 'employer' && <Link to="/dashboard/employer" className="nav-link">Employer Hub</Link>}
              {user.role === 'admin' && <Link to="/dashboard/admin" className="nav-link">Admin Panel</Link>}

              {/* Notifications bell */}
              <div className="notification-bell-container">
                <button className="icon-btn" onClick={() => setNotiOpen(!notiOpen)}>
                  <FiBell />
                  {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
                </button>

                {notiOpen && (
                  <div className="notification-dropdown glass shadow-premium animate-scale">
                    <div className="noti-header">
                      <h3>Notifications</h3>
                      {unreadCount > 0 && <button onClick={markAllRead}>Mark all read</button>}
                    </div>
                    <div className="noti-list">
                      {notifications.length === 0 ? (
                        <p className="no-noti">No notifications yet</p>
                      ) : (
                        notifications.slice(0, 5).map((noti) => (
                          <div key={noti._id} className={`noti-item ${!noti.isRead ? 'unread' : ''}`}>
                            <h4>{noti.title}</h4>
                            <p>{noti.message}</p>
                            <span className="noti-date">{new Date(noti.createdAt).toLocaleDateString()}</span>
                          </div>
                        ))
                      )}
                    </div>
                    <Link to="/notifications" className="view-all-noti" onClick={() => setNotiOpen(false)}>
                      View all notifications
                    </Link>
                  </div>
                )}
              </div>

              {/* Profile Icon */}
              <Link to="/profile" className="profile-link icon-btn" title="View Profile">
                <FiUser />
              </Link>

              {/* Logout */}
              <button className="logout-btn" onClick={handleLogout}>
                <FiLogOut /> Logout
              </button>
            </>
          ) : (
            <div className="navbar-guest-actions">
              <Link to="/login" className="btn-secondary">Log In</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </div>
          )}

          {/* Theme Toggle */}
          <button className="theme-toggle icon-btn" onClick={toggleTheme}>
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="navbar-mobile-controls">
          <button className="theme-toggle icon-btn" onClick={toggleTheme}>
            {theme === 'dark' ? <FiSun /> : <FiMoon />}
          </button>
          {isAuthenticated && (
            <Link to="/notifications" className="icon-btn mobile-bell">
              <FiBell />
              {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
            </Link>
          )}
          <button className="icon-btn menu-trigger" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="navbar-mobile-drawer glass animate-fade">
          <Link to="/jobs" onClick={() => setMenuOpen(false)}>Find Jobs</Link>
          <Link to="/about" onClick={() => setMenuOpen(false)}>About</Link>
          <Link to="/contact" onClick={() => setMenuOpen(false)}>Contact</Link>

          {isAuthenticated ? (
            <>
              {user.role === 'seeker' && <Link to="/dashboard/seeker" onClick={() => setMenuOpen(false)}>Dashboard</Link>}
              {user.role === 'employer' && <Link to="/dashboard/employer" onClick={() => setMenuOpen(false)}>Employer Hub</Link>}
              {user.role === 'admin' && <Link to="/dashboard/admin" onClick={() => setMenuOpen(false)}>Admin Panel</Link>}
              <Link to="/profile" onClick={() => setMenuOpen(false)}>My Profile</Link>
              <button className="mobile-logout" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <div className="mobile-auth-buttons">
              <Link to="/login" className="btn-secondary" onClick={() => setMenuOpen(false)}>Log In</Link>
              <Link to="/register" className="btn-primary" onClick={() => setMenuOpen(false)}>Register</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
