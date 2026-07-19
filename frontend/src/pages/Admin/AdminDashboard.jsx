import React, { useState, useEffect } from 'react';
import { FiActivity, FiUsers, FiLayers, FiAlertTriangle, FiCheck } from 'react-icons/fi';
import Button from '../../components/common/Button';
import Toast from '../../components/common/Toast';
import api from '../../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  // Stats States
  const [stats, setStats] = useState(null);

  // Users Management State
  const [usersList, setUsersList] = useState([]);
  const [userPage, setUserPage] = useState(1);
  const [userTotalPages, setUserTotalPages] = useState(1);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Reports State
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/stats');
      if (res.data?.success) setStats(res.data.stats);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await api.get(`/admin/users?page=${userPage}`);
      if (res.data?.success) {
        setUsersList(res.data.users);
        setUserTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const fetchReports = async () => {
    setLoadingReports(true);
    try {
      const res = await api.get('/admin/reports');
      if (res.data?.success) setReports(res.data.reports);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'overview') fetchStats();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'reports') fetchReports();
  }, [activeTab, userPage]);

  // Toggle suspension state
  const handleToggleUserStatus = async (userId, currentStatus) => {
    const targetStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      const res = await api.put(`/admin/users/${userId}/status`, { status: targetStatus });
      if (res.data?.success) {
        setToast({ type: 'success', message: `User status changed to ${targetStatus} successfully.` });
        setUsersList((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, status: targetStatus } : u))
        );
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to update user.' });
    }
  };

  const sidebarLinks = [
    { label: 'Overview', tab: 'overview', icon: <FiActivity /> },
    { label: 'User Control', tab: 'users', icon: <FiUsers /> },
    { label: 'Abuse Reports', tab: 'reports', icon: <FiAlertTriangle /> },
  ];

  return (
    <div className="dashboard-container animate-fade">
      {/* Sidebar Navigation */}
      <aside className="dashboard-sidebar-wrapper">
        <div className="dashboard-sidebar-inner glass">
          <div className="dashboard-user-card">
            <h3>Admin Console</h3>
            <span>System Management</span>
          </div>
          <div className="sidebar-menu-links">
            {sidebarLinks.map((link, idx) => (
              <button
                key={idx}
                className={`menu-link-btn ${activeTab === link.tab ? 'active' : ''}`}
                onClick={() => setActiveTab(link.tab)}
              >
                {link.icon} {link.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main dashboard content */}
      <main className="dashboard-main-content">
        {activeTab === 'overview' && (
          <div className="dashboard-tab-view glass shadow-premium animate-fade">
            <h2>Platform Core Metrics</h2>
            <p className="tab-subtitle">Global summary of JobBoard Pro activities.</p>

            {loading ? (
              <div>Aggregating platform metrics...</div>
            ) : (
              <div className="admin-stats-grid">
                <div className="admin-stat-box glass border">
                  <h3>{stats?.totalUsers || 0}</h3>
                  <span>Total Users</span>
                </div>
                <div className="admin-stat-box glass border">
                  <h3>{stats?.totalJobs || 0}</h3>
                  <span>Total Job Openings</span>
                </div>
                <div className="admin-stat-box glass border">
                  <h3>{stats?.totalApplications || 0}</h3>
                  <span>Job Applications</span>
                </div>
                <div className="admin-stat-box glass border">
                  <h3>{stats?.totalCompanies || 0}</h3>
                  <span>Corporate Entities</span>
                </div>
              </div>
            )}

            {/* Category summary */}
            <div className="category-stats-list">
              <h3>Opportunities Count by Industry</h3>
              <div className="cat-stats-grid">
                {stats?.categoryStats?.map((c, i) => (
                  <div key={i} className="cat-stat-row glass border">
                    <span>{c.name}</span>
                    <strong>{c.count} openings</strong>
                  </div>
                ))}
                {(!stats?.categoryStats || stats.categoryStats.length === 0) && (
                  <p className="no-data-text">No category data available.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="dashboard-tab-view glass shadow-premium animate-fade">
            <h2>User Account Control</h2>
            <p className="tab-subtitle">Audit registered user accounts, restrict access, or lift bans.</p>

            <div className="users-table-wrapper border">
              {loadingUsers ? (
                <div style={{ padding: 'var(--space-md)' }}>Loading users list...</div>
              ) : (
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((usr) => (
                      <tr key={usr._id}>
                        <td><strong>{usr.firstName} {usr.lastName}</strong></td>
                        <td>{usr.email}</td>
                        <td><span className={`role-badge ${usr.role}`}>{usr.role}</span></td>
                        <td>
                          <span className={`status-badge status-${usr.status}`}>
                            {usr.status}
                          </span>
                        </td>
                        <td>
                          {usr.role !== 'admin' && (
                            <Button
                              size="sm"
                              variant={usr.status === 'active' ? 'error' : 'success'}
                              onClick={() => handleToggleUserStatus(usr._id, usr.status)}
                            >
                              {usr.status === 'active' ? 'Block' : 'Unblock'}
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* User page paginations */}
            {userTotalPages > 1 && (
              <div className="pagination">
                <button disabled={userPage === 1} onClick={() => setUserPage((p) => Math.max(1, p - 1))}>
                  Previous
                </button>
                <span>Page {userPage} of {userTotalPages}</span>
                <button disabled={userPage === userTotalPages} onClick={() => setUserPage((p) => Math.min(userTotalPages, p + 1))}>
                  Next
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="dashboard-tab-view glass shadow-premium animate-fade">
            <h2>Abuse Flags & Reports</h2>
            <p className="tab-subtitle">Review listings flags submitted by platform visitors.</p>

            <div className="reports-list">
              {loadingReports ? (
                <div>Loading moderation reports...</div>
              ) : reports.length === 0 ? (
                <p className="no-postings-text">No listings flags reported yet.</p>
              ) : (
                reports.map((rep) => (
                  <div key={rep._id} className="report-item-card glass border">
                    <div className="report-meta-header">
                      <span className="report-badge-red"><FiAlertTriangle /> Flagged: {rep.reason}</span>
                      <span>By Seeker: {rep.reporter?.firstName} {rep.reporter?.lastName}</span>
                    </div>
                    <p className="report-details-body">
                      Details: "{rep.details}"
                    </p>
                    <div className="report-target-details border-t">
                      <span>Target Listing ID: {rep.targetJob?._id || 'Deleted listing'}</span>
                      {rep.targetJob?.title && (
                        <span>Job Title: <strong>{rep.targetJob.title}</strong></span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default AdminDashboard;
