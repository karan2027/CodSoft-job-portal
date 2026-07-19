import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { FiUser, FiBookmark, FiBriefcase, FiUploadCloud, FiClock, FiFileText } from 'react-icons/fi';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import JobCard from '../../components/cards/JobCard';
import Toast from '../../components/common/Toast';
import api from '../../services/api';
import './CandidateDashboard.css';

const CandidateDashboard = () => {
  const { user, updateProfileState } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [toast, setToast] = useState(null);

  // Profile Form States
  const [title, setTitle] = useState(user?.seekerProfile?.title || '');
  const [bio, setBio] = useState(user?.seekerProfile?.bio || '');
  const [updating, setUpdating] = useState(false);

  // Resume Upload State
  const [resumeFile, setResumeFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Bookmarks & Applications
  const [savedJobs, setSavedJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loadingLists, setLoadingLists] = useState(false);

  const fetchLists = async () => {
    setLoadingLists(true);
    try {
      const savedRes = await api.get('/users/saved-jobs');
      if (savedRes.data?.success) setSavedJobs(savedRes.data.savedJobs);

      const appRes = await api.get('/applications/seeker/my-applications');
      if (appRes.data?.success) setApplications(appRes.data.applications);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLists(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'saved' || activeTab === 'applied') {
      fetchLists();
    }
  }, [activeTab]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const res = await api.put('/users/profile', {
        seekerProfile: { title, bio },
      });
      if (res.data?.success) {
        updateProfileState(res.data.profile);
        setToast({ type: 'success', message: 'Profile updated successfully!' });
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to update profile details.' });
    } finally {
      setUpdating(false);
    }
  };

  const handleResumeUpload = async (e) => {
    e.preventDefault();
    if (!resumeFile) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', resumeFile);

    try {
      const res = await api.post('/users/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        const profileRes = await api.get('/users/profile');
        updateProfileState(profileRes.data.profile);
        setToast({ type: 'success', message: 'Resume uploaded successfully!' });
        setResumeFile(null);
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Resume upload failed.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSaveToggle = async (jobId) => {
    try {
      await api.delete(`/users/saved-jobs/${jobId}`);
      setSavedJobs((prev) => prev.filter((j) => j._id !== jobId));
      setToast({ type: 'success', message: 'Removed from saved jobs.' });
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const sidebarLinks = [
    { label: 'Edit Profile', tab: 'profile', icon: <FiUser /> },
    { label: 'Applied Jobs', tab: 'applied', icon: <FiBriefcase /> },
    { label: 'Saved Jobs', tab: 'saved', icon: <FiBookmark /> },
  ];

  return (
    <div className="dashboard-container animate-fade">
      {/* Sidebar navigation */}
      <aside className="dashboard-sidebar-wrapper">
        <div className="dashboard-sidebar-inner glass">
          <div className="dashboard-user-card">
            <img src={user?.avatarUrl} alt="Avatar" className="dash-avatar" />
            <h3>{user?.firstName} {user?.lastName}</h3>
            <span>Job Seeker</span>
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
        {activeTab === 'profile' && (
          <div className="dashboard-tab-view glass shadow-premium animate-fade">
            <h2>Edit Professional Profile</h2>
            <p className="tab-subtitle">Configure your resume and career details to stand out to employers.</p>
            
            {/* Resume Upload Box */}
            <div className="resume-section-box">
              <h3>Resume Document</h3>
              <form onSubmit={handleResumeUpload} className="resume-upload-form">
                {user?.seekerProfile?.resumeUrl ? (
                  <div className="resume-exists-box glass">
                    <FiFileText className="res-icon" />
                    <div className="res-details">
                      <span>My Uploaded Resume</span>
                      <a href={user.seekerProfile.resumeUrl} target="_blank" rel="noreferrer" className="gradient-text">
                        Download / View Current PDF
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="no-resume-text">No resume uploaded. Please upload a PDF file to submit job applications.</p>
                )}

                <div className="file-input-wrapper">
                  <input
                    type="file"
                    accept=".pdf"
                    id="resume-file"
                    onChange={(e) => setResumeFile(e.target.files[0])}
                  />
                  <label htmlFor="resume-file" className="file-upload-label">
                    <FiUploadCloud /> {resumeFile ? resumeFile.name : 'Choose PDF file'}
                  </label>
                  {resumeFile && (
                    <Button type="submit" loading={uploading} size="sm">
                      Upload
                    </Button>
                  )}
                </div>
              </form>
            </div>

            {/* Profile fields form */}
            <form onSubmit={handleProfileUpdate} className="profile-details-form">
              <h3>Career Information</h3>
              <Input
                label="Professional Title"
                placeholder="e.g. Senior Frontend Engineer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <div className="input-group">
                <label className="input-label">Bio (Short summary)</label>
                <textarea
                  className="input-field textarea-field"
                  placeholder="Tell employers about your expertise..."
                  rows="4"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </div>
              <Button type="submit" loading={updating} className="save-profile-btn">
                Save Changes
              </Button>
            </form>
          </div>
        )}

        {activeTab === 'applied' && (
          <div className="dashboard-tab-view glass shadow-premium animate-fade">
            <h2>Track Applications</h2>
            <p className="tab-subtitle">Check the current progress of jobs you have applied to.</p>

            <div className="applied-list">
              {loadingLists ? (
                <div>Loading applications...</div>
              ) : applications.length === 0 ? (
                <div className="empty-state">
                  <FiBriefcase />
                  <p>You have not applied to any job listings yet.</p>
                  <Link to="/jobs" className="btn-primary">Search Jobs</Link>
                </div>
              ) : (
                applications.map((app) => (
                  <div key={app._id} className="applicant-item-card glass border">
                    <div className="app-item-info">
                      <h4>{app.job?.title}</h4>
                      <span>{app.job?.company?.name} &bull; {app.job?.location}</span>
                      <p className="app-date"><FiClock /> Applied on {new Date(app.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="app-item-status-wrapper">
                      <span className={`status-badge status-${app.status}`}>
                        {app.status}
                      </span>
                      {app.feedback && (
                        <p className="feedback-text">Feedback: "{app.feedback}"</p>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'saved' && (
          <div className="dashboard-tab-view glass shadow-premium animate-fade">
            <h2>Bookmarked Opportunities</h2>
            <p className="tab-subtitle">Your saved job postings lists.</p>

            <div className="saved-jobs-grid">
              {loadingLists ? (
                <div>Loading saved jobs...</div>
              ) : savedJobs.length === 0 ? (
                <div className="empty-state">
                  <FiBookmark />
                  <p>No job listings saved yet.</p>
                  <Link to="/jobs" className="btn-primary">Explore Jobs</Link>
                </div>
              ) : (
                savedJobs.map((job) => (
                  <JobCard
                    key={job._id}
                    job={job}
                    isSavedInitial={true}
                    onSaveToggle={handleSaveToggle}
                  />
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

export default CandidateDashboard;
