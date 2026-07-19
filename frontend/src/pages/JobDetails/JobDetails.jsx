import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiMapPin, FiBriefcase, FiDollarSign, FiClock, FiCheck, FiArrowLeft, FiAlertCircle } from 'react-icons/fi';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Toast from '../../components/common/Toast';
import Skeleton from '../../components/common/Skeleton';
import api from '../../services/api';
import './JobDetails.css';

const JobDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // API States
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Application States
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  // Toast State
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        if (res.data && res.data.success) {
          setJob(res.data.job);

          // Check if candidate already applied
          if (isAuthenticated && user.role === 'seeker') {
            const appRes = await api.get('/applications/seeker/my-applications');
            if (appRes.data && appRes.data.success) {
              const applied = appRes.data.applications.some((app) => app.job?._id === id);
              setHasApplied(applied);
            }
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load job listing details');
      } finally {
        setLoading(false);
      }
    };

    fetchJobDetails();
  }, [id, isAuthenticated, user]);

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!user.seekerProfile?.resumeUrl) {
      setToast({
        type: 'error',
        message: 'Please upload your resume in your Profile settings before applying.',
      });
      return;
    }

    setIsApplyModalOpen(true);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/applications', { jobId: id, coverLetter });
      if (res.data && res.data.success) {
        setHasApplied(true);
        setIsApplyModalOpen(false);
        setToast({
          type: 'success',
          message: 'Your application has been submitted successfully!',
        });
      }
    } catch (err) {
      setToast({
        type: 'error',
        message: err.response?.data?.message || 'Failed to submit application.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="job-details-page loading-state animate-fade">
        <Skeleton variant="title" width="60%" height="32px" />
        <Skeleton variant="text" width="40%" height="20px" />
        <div className="details-skeleton-grid">
          <Skeleton variant="rect" width="100%" height="300px" />
          <Skeleton variant="rect" width="100%" height="300px" />
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="job-details-page error-state animate-fade">
        <FiAlertCircle className="error-icon" />
        <h2>Listing Not Found</h2>
        <p>{error || 'The job listing you are looking for does not exist or has expired.'}</p>
        <Link to="/jobs" className="btn-primary"><FiArrowLeft /> Back to Jobs</Link>
      </div>
    );
  }

  return (
    <div className="job-details-page animate-fade">
      <Link to="/jobs" className="back-link"><FiArrowLeft /> Back to job listings</Link>

      <div className="job-details-grid">
        {/* Left Side: Description */}
        <main className="job-main-info glass shadow-premium">
          <div className="job-info-header">
            <h1 className="job-title">{job.title}</h1>
            <div className="job-meta-rows">
              <span><FiMapPin /> {job.location}</span>
              <span><FiBriefcase /> {job.jobType.replace('-', ' ')}</span>
              <span><FiClock /> Posted on {new Date(job.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="job-detail-section">
            <h3>Role Description</h3>
            <div className="details-text" dangerouslySetInnerHTML={{ __html: job.description.replace(/\n/g, '<br />') }} />
          </div>

          <div className="job-detail-section">
            <h3>Skills & Requirements</h3>
            <div className="skills-badge-list">
              {job.skillsRequired?.map((skill) => (
                <span key={skill._id} className="skill-badge">{skill.name}</span>
              ))}
            </div>
          </div>
        </main>

        {/* Right Side: Company & Action Box */}
        <aside className="job-action-sidebar glass shadow-premium">
          <div className="company-sidebar-info">
            <img
              src={job.company?.logoUrl || 'https://cdn-icons-png.flaticon.com/512/3596/3596091.png'}
              alt={`${job.company?.name} Logo`}
              className="company-sidebar-logo"
            />
            <h2>{job.company?.name}</h2>
            <p className="company-sidebar-desc">{job.company?.description?.slice(0, 150)}...</p>
            <a href={job.company?.websiteUrl} target="_blank" rel="noreferrer" className="company-web-link">
              Visit corporate website
            </a>
          </div>

          <hr className="sidebar-divider" />

          <div className="salary-box">
            <span>Annual Compensation</span>
            <h3>
              <FiDollarSign /> {job.salaryRange.minSalary.toLocaleString()} - {job.salaryRange.maxSalary.toLocaleString()}
            </h3>
          </div>

          {/* Action buttons */}
          {user?.role === 'employer' ? (
            <p className="role-restriction-text">Employers cannot submit applications to listings.</p>
          ) : user?.role === 'admin' ? (
            <p className="role-restriction-text">Log in as Seeker to submit applications.</p>
          ) : hasApplied ? (
            <div className="applied-success-badge">
              <FiCheck /> You have submitted an application
            </div>
          ) : (
            <Button size="lg" className="apply-now-btn" onClick={handleApplyClick}>
              Apply for this role
            </Button>
          )}
        </aside>
      </div>

      {/* Application Submission Dialog */}
      <Modal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        title="Submit Application"
      >
        <form onSubmit={handleApplySubmit} className="apply-form-modal">
          <p className="apply-modal-intro">
            Applying for <strong>{job.title}</strong> at <strong>{job.company?.name}</strong>.
          </p>
          <div className="resume-notice-box glass">
            <span>Attached Resume:</span>
            <p>{user?.seekerProfile?.resumeUrl?.split('/').pop() || 'My-Uploaded-Resume.pdf'}</p>
          </div>
          <div className="input-group">
            <label className="input-label">Cover Letter (Optional)</label>
            <textarea
              className="input-field textarea-field"
              placeholder="Why are you a good fit for this role?..."
              rows="6"
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            />
          </div>
          <div className="form-modal-actions">
            <Button variant="secondary" onClick={() => setIsApplyModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>

      {/* Success/Error Alerts */}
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

export default JobDetails;
