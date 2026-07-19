import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiBriefcase, FiDollarSign, FiBookmark, FiClock } from 'react-icons/fi';
import Card from '../ui/Card';
import Button from '../common/Button';
import './JobCard.css';

const JobCard = ({ job, isSavedInitial = false, onSaveToggle }) => {
  const [isSaved, setIsSaved] = useState(isSavedInitial);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (saving) return;

    setSaving(true);
    const success = await onSaveToggle(job._id, isSaved);
    if (success) {
      setIsSaved(!isSaved);
    }
    setSaving(false);
  };

  // Helper to format salary
  const formatSalary = (min, max, curr) => {
    const symbol = curr === 'USD' ? '$' : curr;
    if (min >= 1000) {
      return `${symbol}${(min / 1000).toFixed(0)}k - ${symbol}${(max / 1000).toFixed(0)}k`;
    }
    return `${symbol}${min} - ${symbol}${max}`;
  };

  // Helper to display "days ago"
  const getDaysAgo = (dateStr) => {
    const postedDate = new Date(dateStr);
    const diffTime = Math.abs(new Date() - postedDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays <= 1) return 'Today';
    return `${diffDays} days ago`;
  };

  return (
    <Card hoverEffect={true} className="job-card-item">
      <Link to={`/jobs/${job._id}`} className="job-card-link-wrapper">
        <div className="job-card-header">
          <img
            src={job.company?.logoUrl || 'https://cdn-icons-png.flaticon.com/512/3596/3596091.png'}
            alt={`${job.company?.name || 'Company'} Logo`}
            className="job-card-logo"
            onError={(e) => {
              e.target.src = 'https://cdn-icons-png.flaticon.com/512/3596/3596091.png';
            }}
          />
          <div className="job-card-title-group">
            <h3>{job.title}</h3>
            <span className="job-card-company">{job.company?.name || 'Private Corporate'}</span>
          </div>
          <button
            className={`job-card-save ${isSaved ? 'saved' : ''}`}
            onClick={handleSave}
            disabled={saving}
            title={isSaved ? 'Unsave job' : 'Save job'}
          >
            <FiBookmark />
          </button>
        </div>

        <div className="job-card-meta">
          <span className="meta-tag"><FiMapPin /> {job.location}</span>
          <span className="meta-tag"><FiBriefcase /> {job.jobType.replace('-', ' ')}</span>
          <span className="meta-tag"><FiDollarSign /> {formatSalary(job.salaryRange.minSalary, job.salaryRange.maxSalary, job.salaryRange.currency)}</span>
        </div>

        <div className="job-card-skills">
          {job.skillsRequired?.slice(0, 3).map((skill) => (
            <span key={skill._id} className="skill-badge">{skill.name}</span>
          ))}
          {job.skillsRequired?.length > 3 && (
            <span className="skill-badge-more">+{job.skillsRequired.length - 3} more</span>
          )}
        </div>

        <div className="job-card-footer">
          <span className="job-card-date"><FiClock /> {getDaysAgo(job.createdAt)}</span>
          <span className="job-card-mode-badge">{job.workMode}</span>
        </div>
      </Link>
    </Card>
  );
};

export default JobCard;
