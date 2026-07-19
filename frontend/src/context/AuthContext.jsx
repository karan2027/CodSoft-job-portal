import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';
import api, { setAccessToken } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Silent refresh on startup
  useEffect(() => {
    const silentRefresh = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/refresh`,
          { withCredentials: true }
        );

        if (response.data && response.data.success) {
          const { accessToken } = response.data;
          setAccessToken(accessToken);

          // Get user details
          const profileResponse = await api.get('/users/profile');
          if (profileResponse.data && profileResponse.data.success) {
            setUser(profileResponse.data.profile);
          }
        }
      } catch (error) {
        console.log('No active session detected on startup.');
      } finally {
        setLoading(false);
      }
    };

    silentRefresh();

    // Listen for global force logout calls (e.g. from axios interceptor on 401)
    const handleForceLogout = () => {
      setUser(null);
      setAccessToken(null);
    };

    window.addEventListener('auth-force-logout', handleForceLogout);
    return () => {
      window.removeEventListener('auth-force-logout', handleForceLogout);
    };
  }, []);

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data && response.data.success) {
        const { accessToken, user: loggedUser } = response.data;
        setAccessToken(accessToken);
        setUser(loggedUser);
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please try again.',
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await api.post('/auth/register', userData);
      if (response.data && response.data.success) {
        return { success: true, message: response.data.message };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.',
      };
    }
  };

  const verifyEmail = async (email, otp) => {
    try {
      const response = await api.post('/auth/verify-email', { email, otp });
      if (response.data && response.data.success) {
        const { accessToken, user: loggedUser } = response.data;
        setAccessToken(accessToken);
        setUser(loggedUser);
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Verification failed.',
      };
    }
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout request failed:', error.message);
    } finally {
      setUser(null);
      setAccessToken(null);
    }
  };

  const updateProfileState = (newProfile) => {
    setUser(newProfile);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        verifyEmail,
        logout,
        updateProfileState,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
