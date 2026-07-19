import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import Dropdown from '../common/Dropdown';
import { FiMail, FiLock, FiUser } from 'react-icons/fi';
import './LoginForm.css';

const SignupForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [role, setRole] = useState('seeker');
  
  // OTP Verification Mode
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [otp, setOtp] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, verifyEmail } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await register({ email, password, role, firstName, lastName });
    setLoading(false);

    if (res.success) {
      setIsOtpMode(true);
    } else {
      setError(res.message);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await verifyEmail(email, otp);
    setLoading(false);

    if (res.success) {
      navigate('/');
    } else {
      setError(res.message);
    }
  };

  const roleOptions = [
    { label: 'Job Seeker (Looking for work)', value: 'seeker' },
    { label: 'Employer (Looking to hire)', value: 'employer' },
  ];

  if (isOtpMode) {
    return (
      <form className="auth-form glass shadow-premium animate-scale" onSubmit={handleVerify}>
        <h2>Email Verification</h2>
        <p className="auth-subtitle">We have dispatched a 6-digit verification code to <strong>{email}</strong></p>

        {error && <div className="form-error-alert">{error}</div>}

        <Input
          label="Verification Code"
          type="text"
          placeholder="Enter 6-digit OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
        />

        <Button type="submit" loading={loading} className="auth-submit-btn">
          Verify Account
        </Button>
      </form>
    );
  }

  return (
    <form className="auth-form glass shadow-premium animate-scale" onSubmit={handleRegister}>
      <h2>Create Account</h2>
      <p className="auth-subtitle">Join JobBoard Pro to start your professional journey</p>

      {error && <div className="form-error-alert">{error}</div>}

      <div style={{ display: 'flex', gap: 'var(--space-md)' }}>
        <Input
          label="First Name"
          type="text"
          placeholder="John"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          icon={<FiUser />}
          required
        />
        <Input
          label="Last Name"
          type="text"
          placeholder="Doe"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          icon={<FiUser />}
          required
        />
      </div>

      <Input
        label="Email Address"
        type="email"
        placeholder="john@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        icon={<FiMail />}
        required
      />

      <Input
        label="Password"
        type="password"
        placeholder="Min 6 characters"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        icon={<FiLock />}
        required
      />

      <Dropdown
        label="I am joining as a:"
        options={roleOptions}
        selected={role}
        onChange={setRole}
      />

      <Button type="submit" loading={loading} className="auth-submit-btn">
        Register Account
      </Button>

      <p className="auth-footer-text">
        Already have an account? <Link to="/login">Log In</Link>
      </p>
    </form>
  );
};

export default SignupForm;
