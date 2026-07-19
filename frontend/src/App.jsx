import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { SocketProvider } from './context/SocketContext';

// Layout components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import Landing from './pages/Landing/Landing';
import Jobs from './pages/Jobs/Jobs';
import JobDetails from './pages/JobDetails/JobDetails';
import CandidateDashboard from './pages/Candidate/CandidateDashboard';
import EmployerDashboard from './pages/Employer/EmployerDashboard';
import AdminDashboard from './pages/Admin/AdminDashboard';
import LoginForm from './components/forms/LoginForm';
import SignupForm from './components/forms/SignupForm';

import './styles/global.css';

// Protected Route Guard Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <h3>Loading JobBoard Pro...</h3>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Profile tab redirect helper
const ProfileRedirect = () => {
  const { user } = useAuth();
  if (user?.role === 'seeker') {
    return <Navigate to="/dashboard/seeker" replace />;
  } else if (user?.role === 'employer') {
    return <Navigate to="/dashboard/employer" replace />;
  }
  return <Navigate to="/dashboard/admin" replace />;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
              <Navbar />
              <div style={{ flex: '1 0 auto' }}>
                <Routes>
                  {/* Public routes */}
                  <Route path="/" element={<Landing />} />
                  <Route path="/jobs" element={<Jobs />} />
                  <Route path="/jobs/:id" element={<JobDetails />} />
                  <Route path="/login" element={<LoginForm />} />
                  <Route path="/register" element={<SignupForm />} />
                  
                  {/* Route to redirect profiles */}
                  <Route path="/profile" element={
                    <ProtectedRoute>
                      <ProfileRedirect />
                    </ProtectedRoute>
                  } />

                  {/* Protected Seeker Route */}
                  <Route path="/dashboard/seeker" element={
                    <ProtectedRoute allowedRoles={['seeker']}>
                      <CandidateDashboard />
                    </ProtectedRoute>
                  } />

                  {/* Protected Employer Route */}
                  <Route path="/dashboard/employer" element={
                    <ProtectedRoute allowedRoles={['employer']}>
                      <EmployerDashboard />
                    </ProtectedRoute>
                  } />

                  {/* Protected Admin Route */}
                  <Route path="/dashboard/admin" element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  } />

                  {/* Fallback 404 Page */}
                  <Route path="*" element={
                    <div style={{ padding: '150px 20px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                      <h2>404 - Page Not Found</h2>
                      <p>The page you are trying to visit does not exist.</p>
                      <Link to="/" className="btn-primary" style={{ display: 'inline-block' }}>Go to Homepage</Link>
                    </div>
                  } />
                </Routes>
              </div>
              <Footer />
            </div>
          </BrowserRouter>
        </SocketProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
