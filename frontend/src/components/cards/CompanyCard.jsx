import React from 'react';
import { Link } from 'react-router-dom';
import { FiMapPin, FiBriefcase } from 'react-icons/fi';
import Card from '../ui/Card';
import './CompanyCard.css';

const CompanyCard = ({ company, jobCount = 0 }) => {
  return (
    <Card hoverEffect={true} className="company-card-item">
      <Link to={`/companies/${company._id}`} className="company-card-link-wrapper">
        <div className="company-card-header">
          <img
            src={company.logoUrl || 'https://cdn-icons-png.flaticon.com/512/3596/3596091.png'}
            alt={`${company.name} Logo`}
            className="company-card-logo"
            onError={(e) => {
              e.target.src = 'https://cdn-icons-png.flaticon.com/512/3596/3596091.png';
            }}
          />
          <div className="company-card-title-group">
            <h3>{company.name}</h3>
            <span className="company-card-industry">{company.industry}</span>
          </div>
        </div>

        <p className="company-card-desc">
          {company.description?.slice(0, 100)}...
        </p>

        <div className="company-card-footer">
          <span className="company-meta"><FiMapPin /> {company.headquarters}</span>
          <span className="company-jobs-badge"><FiBriefcase /> {jobCount} open jobs</span>
        </div>
      </Link>
    </Card>
  );
};

export default CompanyCard;
