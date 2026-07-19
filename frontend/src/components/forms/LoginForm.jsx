import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import Input from '../common/Input';
import Button from '../common/Button';
import { FiMail, FiLock } from 'react-icons/fi';
import './LoginForm.css';

const LoginForm = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      navigate('/');
    } else {
      setError(res.message);
    }
  };

  return (
    <form className="auth-form glass shadow-premium animate-scale" onSubmit={handleSubmit}>
      <h2>Welcome Back</h2>
      <p className="auth-subtitle">Enter your credentials to access your account</p>
      
      {error && <div className="form-error-alert">{error}</div>}

      <Input
        label="Email Address"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        icon={<FiMail />}
        required
      />

      <Input
        label="Password"
        type="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        icon={<FiLock />}
        required
      />

      <Button type="submit" loading={loading} className="auth-submit-btn">
        Log In
      </Button>

      <p className="auth-footer-text">
        Don't have an account? <Link to="/register">Create one</Link>
      </p>
    </form>
  );
};

export default LoginForm;
