import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FiSearch, FiMapPin, FiTrendingUp, FiUsers, FiAward } from 'react-icons/fi';
import JobCard from '../../components/cards/JobCard';
import api from '../../services/api';
import './Landing.css';

const Landing = () => {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/jobs?limit=3');
        if (res.data && res.data.success) {
          setFeaturedJobs(res.data.jobs);
        }
      } catch (err) {
        console.error('Failed to load featured jobs:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/jobs?search=${encodeURIComponent(search)}&location=${encodeURIComponent(location)}`);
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

  return (
    <div className="landing-page animate-fade">
      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-container">
          <span className="hero-badge"><FiTrendingUp /> Discover Your Next Career Move</span>
          <h1 className="hero-title">
            Find the World's Most <span className="gradient-text">Exciting Jobs</span>
          </h1>
          <p className="hero-subtitle">
            Connecting premium professionals with industry-leading corporations. Start searching or posting positions today.
          </p>

          <form onSubmit={handleSearchSubmit} className="hero-search-bar glass shadow-premium">
            <div className="search-input-group">
              <FiSearch className="search-icon" />
              <input
                type="text"
                placeholder="Job title, keywords..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="search-divider"></div>
            <div className="search-input-group">
              <FiMapPin className="search-icon" />
              <input
                type="text"
                placeholder="Location (e.g. Remote)..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="hero-search-btn gradient-bg">
              Search Jobs
            </button>
          </form>
        </div>
      </header>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="stats-container">
          <div className="stat-box">
            <FiAward className="stat-icon" />
            <div className="stat-text">
              <h3>10,000+</h3>
              <p>Active Postings</p>
            </div>
          </div>
          <div className="stat-box">
            <FiUsers className="stat-icon" />
            <div className="stat-text">
              <h3>8,500+</h3>
              <p>Verified Employers</p>
            </div>
          </div>
          <div className="stat-box">
            <FiTrendingUp className="stat-icon" />
            <div className="stat-text">
              <h3>94%</h3>
              <p>Hiring Success Rate</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="featured-jobs-section">
        <div className="section-header">
          <h2>Featured Opportunities</h2>
          <p>Explore the most popular listings recommended by our recruitment team.</p>
        </div>

        <div className="featured-jobs-grid">
          {loading ? (
            <div className="loading-placeholder">Loading featured jobs...</div>
          ) : featuredJobs.length === 0 ? (
            <div className="empty-placeholder">No jobs available at this time.</div>
          ) : (
            featuredJobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                onSaveToggle={handleSaveToggle}
              />
            ))
          )}
        </div>

        <div className="view-all-jobs-cta">
          <Link to="/jobs" className="btn-secondary">
            View All Opportunities
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
