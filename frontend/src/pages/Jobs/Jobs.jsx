import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FiSearch, FiMapPin, FiSliders, FiX } from 'react-icons/fi';
import JobCard from '../../components/cards/JobCard';
import Input from '../../components/common/Input';
import Dropdown from '../../components/common/Dropdown';
import Skeleton from '../../components/common/Skeleton';
import api from '../../services/api';
import './Jobs.css';

const Jobs = () => {
  const routerLocation = useLocation();
  const searchParams = new URLSearchParams(routerLocation.search);

  // Search States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');

  // Filter States
  const [jobType, setJobType] = useState('');
  const [workMode, setWorkMode] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [minSalary, setMinSalary] = useState('');
  const [sort, setSort] = useState('newest');

  // API States
  const [jobs, setJobs] = useState([]);
  const [totalJobs, setTotalJobs] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      let query = `?page=${page}&sort=${sort}`;
      if (search) query += `&search=${encodeURIComponent(search)}`;
      if (location) query += `&location=${encodeURIComponent(location)}`;
      if (jobType) query += `&jobType=${jobType}`;
      if (workMode) query += `&workMode=${workMode}`;
      if (experienceLevel) query += `&experienceLevel=${experienceLevel}`;
      if (minSalary) query += `&minSalary=${minSalary}`;

      const res = await api.get(`/jobs${query}`);
      if (res.data && res.data.success) {
        setJobs(res.data.jobs);
        setTotalJobs(res.data.total);
        setTotalPages(res.data.totalPages);
      }
    } catch (err) {
      console.error('Failed to load jobs:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [page, sort, jobType, workMode, experienceLevel, minSalary]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchJobs();
  };

  const clearFilters = () => {
    setJobType('');
    setWorkMode('');
    setExperienceLevel('');
    setMinSalary('');
    setSearch('');
    setLocation('');
    setPage(1);
  };

  const handleSaveToggle = async (jobId, isSaved) => {
    try {
      if (isSaved) {
        await api.delete(`/users/saved-jobs/${jobId}`);
      } else {
        await api.post('/users/saved-jobs', { jobId });
      }
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const sortOptions = [
    { label: 'Newest Postings', value: 'newest' },
    { label: 'Oldest Postings', value: 'oldest' },
    { label: 'Highest Compensation', value: 'salary_desc' },
    { label: 'Lowest Compensation', value: 'salary_asc' },
  ];

  return (
    <div className="jobs-page-container animate-fade">
      {/* Top Search Banner */}
      <section className="search-banner gradient-bg">
        <form onSubmit={handleSearchSubmit} className="search-banner-form glass shadow-premium">
          <div className="banner-input">
            <FiSearch />
            <input
              type="text"
              placeholder="What job role are you looking for?"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="banner-divider"></div>
          <div className="banner-input">
            <FiMapPin />
            <input
              type="text"
              placeholder="City, state, or remote..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <button type="submit" className="banner-btn">Find Jobs</button>
        </form>
      </section>

      {/* Main Grid: Filters + Jobs */}
      <section className="jobs-main-content">
        <button
          className="mobile-filters-trigger btn-secondary"
          onClick={() => setShowMobileFilters(true)}
        >
          <FiSliders /> Filters
        </button>

        {/* Left Filter Sidebar */}
        <aside className={`filters-sidebar glass ${showMobileFilters ? 'show' : ''}`}>
          <div className="filters-header">
            <h3>Filters</h3>
            <button className="clear-all-btn" onClick={clearFilters}>Clear All</button>
            <button className="close-mobile-filters" onClick={() => setShowMobileFilters(false)}>
              <FiX />
            </button>
          </div>

          <div className="filter-group">
            <h4>Work Mode</h4>
            <div className="filter-options">
              {['remote', 'hybrid', 'onsite'].map((mode) => (
                <label key={mode} className="filter-label">
                  <input
                    type="radio"
                    name="workMode"
                    value={mode}
                    checked={workMode === mode}
                    onChange={() => setWorkMode(mode)}
                  />
                  <span>{mode.charAt(0).toUpperCase() + mode.slice(1)}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Job Type</h4>
            <div className="filter-options">
              {['full-time', 'part-time', 'contract', 'internship'].map((type) => (
                <label key={type} className="filter-label">
                  <input
                    type="radio"
                    name="jobType"
                    value={type}
                    checked={jobType === type}
                    onChange={() => setJobType(type)}
                  />
                  <span>{type.replace('-', ' ').charAt(0).toUpperCase() + type.replace('-', ' ').slice(1)}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Experience Level</h4>
            <div className="filter-options">
              {['entry', 'mid', 'senior', 'lead'].map((level) => (
                <label key={level} className="filter-label">
                  <input
                    type="radio"
                    name="experienceLevel"
                    value={level}
                    checked={experienceLevel === level}
                    onChange={() => setExperienceLevel(level)}
                  />
                  <span>{level.charAt(0).toUpperCase() + level.slice(1)}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h4>Minimum Annual Salary</h4>
            <Input
              type="number"
              placeholder="e.g. 50000"
              value={minSalary}
              onChange={(e) => setMinSalary(e.target.value)}
            />
          </div>
        </aside>

        {/* Right Jobs Listing */}
        <div className="jobs-list-container">
          <div className="jobs-list-header">
            <span className="jobs-count">{totalJobs} Job openings found</span>
            <div className="jobs-sort-wrapper">
              <Dropdown
                options={sortOptions}
                selected={sort}
                onChange={setSort}
                placeholder="Sort by"
              />
            </div>
          </div>

          <div className="jobs-grid">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton-job-card glass shadow-premium">
                  <Skeleton variant="circle" width="52px" height="52px" />
                  <Skeleton variant="title" className="ske-title" />
                  <Skeleton variant="text" className="ske-text" />
                  <Skeleton variant="text" className="ske-text" />
                </div>
              ))
            ) : jobs.length === 0 ? (
              <div className="no-jobs-found">
                <h3>No job openings found matching your criteria</h3>
                <p>Try clearing your filters or resetting your search keywords.</p>
                <button className="btn-primary" onClick={clearFilters}>Reset Filters</button>
              </div>
            ) : (
              jobs.map((job) => (
                <JobCard
                  key={job._id}
                  job={job}
                  onSaveToggle={handleSaveToggle}
                />
              ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="pag-btn"
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <span className="pag-info">Page {page} of {totalPages}</span>
              <button
                className="pag-btn"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Jobs;
