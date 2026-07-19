import React from 'react';
import { Link } from 'react-router-dom';
import { FiGithub, FiLinkedin, FiTwitter, FiMail } from 'react-icons/fi';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand-column">
          <Link to="/" className="footer-logo gradient-text">
            JobBoard<span>Pro</span>
          </Link>
          <p className="footer-desc">
            Connecting talented professionals with outstanding opportunities worldwide. Build your corporate dream or your individual path.
          </p>
          <div className="footer-socials">
            <a href="https://github.com" target="_blank" rel="noreferrer"><FiGithub /></a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer"><FiLinkedin /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer"><FiTwitter /></a>
            <a href="mailto:support@jobboardpro.com"><FiMail /></a>
          </div>
        </div>

        <div className="footer-links-column">
          <h4>For Candidates</h4>
          <Link to="/jobs">Browse Jobs</Link>
          <Link to="/saved-jobs">Bookmarks</Link>
          <Link to="/applications">My Applications</Link>
        </div>

        <div className="footer-links-column">
          <h4>For Employers</h4>
          <Link to="/register?role=employer">Create Account</Link>
          <Link to="/dashboard/employer">Employer Hub</Link>
          <Link to="/dashboard/employer">Post a Job</Link>
        </div>

        <div className="footer-links-column">
          <h4>Legal & Support</h4>
          <Link to="/terms">Terms of Service</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/faq">Help & FAQ</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} JobBoard Pro. All rights reserved. Designed for excellence.</p>
      </div>
    </footer>
  );
};

export default Footer;
