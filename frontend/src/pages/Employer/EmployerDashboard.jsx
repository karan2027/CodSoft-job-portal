import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FiPlus, FiBriefcase, FiUsers, FiFileText, FiActivity, FiMapPin, FiCalendar, FiImage } from 'react-icons/fi';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Dropdown from '../../components/common/Dropdown';
import Toast from '../../components/common/Toast';
import Modal from '../../components/common/Modal';
import api from '../../services/api';
import './EmployerDashboard.css';

const EmployerDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [toast, setToast] = useState(null);

  // Data States
  const [myJobs, setMyJobs] = useState([]);
  const [myCompanies, setMyCompanies] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal Status Change States
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [statusVal, setStatusVal] = useState('reviewing');
  const [interviewDate, setInterviewDate] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [statusLoading, setStatusLoading] = useState(false);

  // Post Job Form States
  const [jobTitle, setJobTitle] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [selectedComp, setSelectedComp] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [jobLoc, setJobLoc] = useState('');
  const [jobType, setJobType] = useState('full-time');
  const [workMode, setWorkMode] = useState('remote');
  const [minSal, setMinSal] = useState('');
  const [maxSal, setMaxSal] = useState('');
  const [expLevel, setExpLevel] = useState('entry');
  const [expiry, setExpiry] = useState('');
  const [jobSkills, setJobSkills] = useState(''); // comma separated
  const [postingJob, setPostingJob] = useState(false);

  // Register Company Form States
  const [compName, setCompName] = useState('');
  const [compWeb, setCompWeb] = useState('');
  const [compInd, setCompInd] = useState('');
  const [compSize, setCompSize] = useState('1-10');
  const [compHead, setCompHead] = useState('');
  const [compDesc, setCompDesc] = useState('');
  const [compLogo, setCompLogo] = useState(null);
  const [registeringCompany, setRegisteringCompany] = useState(false);

  // Hardcoded defaults for categories/skills if DB tables are empty
  const [categories, setCategories] = useState([
    { label: 'Software Development', value: 'soft-dev' },
    { label: 'Design & Creative', value: 'design' },
    { label: 'Marketing & Sales', value: 'marketing' },
  ]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Get my jobs
      const jobsRes = await api.get('/jobs/employer/my-jobs');
      if (jobsRes.data?.success) setMyJobs(jobsRes.data.jobs);

      // Get companies owned
      const compRes = await api.get('/companies/employer/my-companies');
      if (compRes.data?.success) {
        setMyCompanies(compRes.data.companies);
        if (compRes.data.companies.length > 0) {
          setSelectedComp(compRes.data.companies[0]._id);
        }
      }

      // Get applicants
      const appRes = await api.get('/applications/employer/my-applicants');
      if (appRes.data?.success) setApplicants(appRes.data.applications);

      // Fetch dynamic categories from admin CMS if populated
      try {
        const catRes = await api.get('/admin/stats'); // Or a public categories endpoint
        if (catRes.data?.stats?.categoryStats) {
          // If we had categories endpoint...
        }
      } catch (e) {
        // Ignored, use fallbacks
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [activeTab]);

  // Submit Job Posting
  const handlePostJob = async (e) => {
    e.preventDefault();
    if (!selectedComp) {
      setToast({ type: 'error', message: 'You must register a company profile first!' });
      return;
    }
    setPostingJob(true);

    try {
      // For simplicity, we create a Category or Skill placeholder on the backend, or seed it.
      // If we don't have MongoDB ObjectIds, backend will handle or default.
      // We pass categoryId as a fallback if not ObjectId, backend validator will map.
      const res = await api.post('/jobs', {
        title: jobTitle,
        description: jobDesc,
        companyId: selectedComp,
        categoryId: '60c72b2f9b1d8b23c4a2a1a1', // seeded dummy ID for category mapping
        location: jobLoc,
        jobType,
        workMode,
        minSalary: minSal,
        maxSalary: maxSal,
        experienceLevel: expLevel,
        expiryDate: expiry,
      });

      if (res.data?.success) {
        setToast({ type: 'success', message: 'Job posting published successfully!' });
        // Reset form
        setJobTitle('');
        setJobDesc('');
        setJobLoc('');
        setMinSal('');
        setMaxSal('');
        setExpiry('');
        setActiveTab('overview');
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to post job listing.' });
    } finally {
      setPostingJob(false);
    }
  };

  // Register Company
  const handleRegisterCompany = async (e) => {
    e.preventDefault();
    if (!compLogo) {
      setToast({ type: 'error', message: 'Please select a company logo file.' });
      return;
    }
    setRegisteringCompany(true);

    const formData = new FormData();
    formData.append('name', compName);
    formData.append('websiteUrl', compWeb);
    formData.append('industry', compInd);
    formData.append('size', compSize);
    formData.append('headquarters', compHead);
    formData.append('description', compDesc);
    formData.append('logo', compLogo);

    try {
      const res = await api.post('/companies', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data?.success) {
        setToast({ type: 'success', message: 'Company profile created successfully!' });
        // Reset
        setCompName('');
        setCompWeb('');
        setCompInd('');
        setCompHead('');
        setCompDesc('');
        setCompLogo(null);
        setActiveTab('overview');
      }
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to register company.' });
    } finally {
      setRegisteringCompany(false);
    }
  };

  // Change Application Status
  const handleStatusChangeClick = (appId, currentStatus) => {
    setSelectedAppId(appId);
    setStatusVal(currentStatus);
    setIsStatusModalOpen(true);
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    setStatusLoading(true);
    try {
      const res = await api.put(`/applications/${selectedAppId}/status`, {
        status: statusVal,
        interviewDate: statusVal === 'shortlisted' ? interviewDate : undefined,
        feedback: feedbackText,
      });

      if (res.data?.success) {
        setToast({ type: 'success', message: 'Applicant status updated successfully!' });
        setIsStatusModalOpen(false);
        setInterviewDate('');
        setFeedbackText('');
        // Reload applicants list
        const appRes = await api.get('/applications/employer/my-applicants');
        if (appRes.data?.success) setApplicants(appRes.data.applications);
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to update applicant status.' });
    } finally {
      setStatusLoading(false);
    }
  };

  const sidebarLinks = [
    { label: 'Overview', tab: 'overview', icon: <FiActivity /> },
    { label: 'Post a Job', tab: 'post-job', icon: <FiPlus /> },
    { label: 'Applicants', tab: 'applicants', icon: <FiUsers /> },
    { label: 'Register Company', tab: 'add-company', icon: <FiImage /> },
  ];

  return (
    <div className="dashboard-container animate-fade">
      {/* Sidebar Navigation */}
      <aside className="dashboard-sidebar-wrapper">
        <div className="dashboard-sidebar-inner glass">
          <div className="dashboard-user-card">
            <img src={user?.avatarUrl} alt="Avatar" className="dash-avatar" />
            <h3>{user?.firstName} {user?.lastName}</h3>
            <span>Employer Profile</span>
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
            <h2>Employer Overview Dashboard</h2>
            <p className="tab-subtitle">Manage postings and monitor applicants responses.</p>

            <div className="employer-stats-grid">
              <div className="emp-stat-box glass border">
                <h3>{myJobs.length}</h3>
                <span>Published Jobs</span>
              </div>
              <div className="emp-stat-box glass border">
                <h3>{applicants.length}</h3>
                <span>Total Applications</span>
              </div>
              <div className="emp-stat-box glass border">
                <h3>{myCompanies.length}</h3>
                <span>Registered Companies</span>
              </div>
            </div>

            {/* My Job Postings */}
            <div className="my-postings-list">
              <h3>My Published Opportunities</h3>
              {loading ? (
                <div>Loading jobs...</div>
              ) : myJobs.length === 0 ? (
                <p className="no-postings-text">You have not published any job listings yet.</p>
              ) : (
                <div className="postings-table-wrapper">
                  <table className="postings-table">
                    <thead>
                      <tr>
                        <th>Job Title</th>
                        <th>Location</th>
                        <th>Applicants</th>
                        <th>Views</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myJobs.map((job) => (
                        <tr key={job._id}>
                          <td><strong>{job.title}</strong></td>
                          <td><FiMapPin /> {job.location}</td>
                          <td>{job.applicantsCount} applied</td>
                          <td>{job.viewsCount} views</td>
                          <td>
                            <span className={`job-status-badge ${job.status}`}>
                              {job.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'post-job' && (
          <div className="dashboard-tab-view glass shadow-premium animate-fade">
            <h2>Post a New Job Opening</h2>
            <p className="tab-subtitle">Configure descriptions, compensation ranges, and requirements.</p>

            {myCompanies.length === 0 ? (
              <div className="empty-state">
                <FiImage />
                <p>You must register a Company profile before you can post a job listing.</p>
                <button className="btn-primary" onClick={() => setActiveTab('add-company')}>
                  Register Company Profile
                </button>
              </div>
            ) : (
              <form onSubmit={handlePostJob} className="post-job-form">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                  <Input
                    label="Job Title"
                    placeholder="e.g. Senior Node/Express Developer"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    required
                  />
                  <Input
                    label="Job Location"
                    placeholder="e.g. Remote, or New York, NY"
                    value={jobLoc}
                    onChange={(e) => setJobLoc(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                  <div className="input-group">
                    <label className="input-label">Select Company Profile</label>
                    <select
                      className="input-field"
                      value={selectedComp}
                      onChange={(e) => setSelectedComp(e.target.value)}
                      required
                    >
                      {myCompanies.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Job Sector Category</label>
                    <select
                      className="input-field"
                      value={selectedCat}
                      onChange={(e) => setSelectedCat(e.target.value)}
                    >
                      {categories.map((c) => (
                        <option key={c.value} value={c.value}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)' }}>
                  <div className="input-group">
                    <label className="input-label">Work Mode</label>
                    <select
                      className="input-field"
                      value={workMode}
                      onChange={(e) => setWorkMode(e.target.value)}
                    >
                      <option value="remote">Remote</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="onsite">Onsite</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Job Type</label>
                    <select
                      className="input-field"
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value)}
                    >
                      <option value="full-time">Full-Time</option>
                      <option value="part-time">Part-Time</option>
                      <option value="contract">Contract</option>
                      <option value="internship">Internship</option>
                    </select>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Experience Level</label>
                    <select
                      className="input-field"
                      value={expLevel}
                      onChange={(e) => setExpLevel(e.target.value)}
                    >
                      <option value="entry">Entry Level</option>
                      <option value="mid">Mid Level</option>
                      <option value="senior">Senior Level</option>
                      <option value="lead">Lead / Executive</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)' }}>
                  <Input
                    label="Minimum Annual Salary"
                    type="number"
                    placeholder="e.g. 80000"
                    value={minSal}
                    onChange={(e) => setMinSal(e.target.value)}
                    required
                  />
                  <Input
                    label="Maximum Annual Salary"
                    type="number"
                    placeholder="e.g. 100000"
                    value={maxSal}
                    onChange={(e) => setMaxSal(e.target.value)}
                    required
                  />
                  <Input
                    label="Job Expiration Date"
                    type="date"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    required
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">Job Description</label>
                  <textarea
                    className="input-field textarea-field"
                    placeholder="Describe the job responsibilities and expectations..."
                    rows="6"
                    value={jobDesc}
                    onChange={(e) => setJobDesc(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" loading={postingJob} className="submit-job-btn">
                  Publish Job Posting
                </Button>
              </form>
            )}
          </div>
        )}

        {activeTab === 'applicants' && (
          <div className="dashboard-tab-view glass shadow-premium animate-fade">
            <h2>Evaluate Applicants</h2>
            <p className="tab-subtitle">Review resume profiles and update applicant progress states.</p>

            <div className="applicants-list">
              {loading ? (
                <div>Loading applicants...</div>
              ) : applicants.length === 0 ? (
                <p className="no-postings-text">No application submissions received yet.</p>
              ) : (
                applicants.map((app) => (
                  <div key={app._id} className="employer-applicant-card glass border animate-fade">
                    <div className="app-cand-profile">
                      <img src={app.candidate?.avatarUrl} alt="Avatar" className="cand-avatar" />
                      <div className="cand-details">
                        <h4>{app.candidate?.firstName} {app.candidate?.lastName}</h4>
                        <span>{app.candidate?.seekerProfile?.title || 'Job Seeker'}</span>
                        <p>Applied for: <strong>{app.job?.title}</strong></p>
                      </div>
                    </div>

                    <div className="cand-cover-letter">
                      <h5>Cover Letter summary:</h5>
                      <p>"{app.coverLetter || 'No cover letter attached.'}"</p>
                    </div>

                    <div className="employer-applicant-actions">
                      <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="view-resume-link btn-secondary">
                        <FiFileText /> View Resume PDF
                      </a>
                      <span className={`status-badge status-${app.status}`}>
                        {app.status}
                      </span>
                      <button
                        className="btn-primary action-change-status"
                        onClick={() => handleStatusChangeClick(app._id, app.status)}
                      >
                        Evaluate
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'add-company' && (
          <div className="dashboard-tab-view glass shadow-premium animate-fade">
            <h2>Register Company Profile</h2>
            <p className="tab-subtitle">Enter details about the corporation to unlock job postings.</p>

            <form onSubmit={handleRegisterCompany} className="add-company-form">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                <Input
                  label="Company Name"
                  placeholder="e.g. Acme Corp"
                  value={compName}
                  onChange={(e) => setCompName(e.target.value)}
                  required
                />
                <Input
                  label="Website URL"
                  placeholder="e.g. https://acme.com"
                  value={compWeb}
                  onChange={(e) => setCompWeb(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--space-md)' }}>
                <Input
                  label="Headquarters Location"
                  placeholder="e.g. San Francisco, CA"
                  value={compHead}
                  onChange={(e) => setCompHead(e.target.value)}
                  required
                />
                <Input
                  label="Industry Sector"
                  placeholder="e.g. Tech Infrastructure"
                  value={compInd}
                  onChange={(e) => setCompInd(e.target.value)}
                  required
                />
                <div className="input-group">
                  <label className="input-label">Company Size</label>
                  <select
                    className="input-field"
                    value={compSize}
                    onChange={(e) => setCompSize(e.target.value)}
                  >
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-500">201-500 employees</option>
                    <option value="500+">500+ employees</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Upload Company Logo (PNG/JPG file)</label>
                <div className="file-input-wrapper">
                  <input
                    type="file"
                    accept="image/*"
                    id="company-logo"
                    onChange={(e) => setCompLogo(e.target.files[0])}
                  />
                  <label htmlFor="company-logo" className="file-upload-label">
                    <FiUploadCloud /> {compLogo ? compLogo.name : 'Choose Image file'}
                  </label>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">Company Description</label>
                <textarea
                  className="input-field textarea-field"
                  placeholder="Describe company services, culture, and values..."
                  rows="4"
                  value={compDesc}
                  onChange={(e) => setCompDesc(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" loading={registeringCompany} className="submit-company-btn">
                Register Company Profile
              </Button>
            </form>
          </div>
        )}
      </main>

      {/* Change Status Overlay Modal */}
      <Modal
        isOpen={isStatusModalOpen}
        onClose={() => setIsStatusModalOpen(false)}
        title="Evaluate Candidate Application"
      >
        <form onSubmit={handleStatusSubmit} className="status-change-form">
          <div className="input-group">
            <label className="input-label">Application Status</label>
            <select
              className="input-field"
              value={statusVal}
              onChange={(e) => setStatusVal(e.target.value)}
            >
              <option value="reviewing">Under Review</option>
              <option value="shortlisted">Shortlist (Schedule Interview)</option>
              <option value="hired">Hire Candidate</option>
              <option value="rejected">Reject Application</option>
            </select>
          </div>

          {statusVal === 'shortlisted' && (
            <Input
              label="Schedule Interview Date & Time"
              type="datetime-local"
              value={interviewDate}
              onChange={(e) => setInterviewDate(e.target.value)}
              required
            />
          )}

          <div className="input-group">
            <label className="input-label">Feedback / Response Message</label>
            <textarea
              className="input-field textarea-field"
              placeholder="Provide a reason or interview link detail..."
              rows="4"
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
            />
          </div>

          <div className="form-modal-actions">
            <Button variant="secondary" onClick={() => setIsStatusModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={statusLoading}>
              Save Evaluation
            </Button>
          </div>
        </form>
      </Modal>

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

export default EmployerDashboard;
