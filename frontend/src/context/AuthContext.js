import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import config from '../config/config';

const AuthContext = createContext(null);

const getAuthError = (error, fallback) => {
  const data = error.response?.data;
  if (data?.errors?.length) {
    return data.errors.map((item) => item.msg).join(', ');
  }

  return data?.error || data?.message || fallback;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Verify token and get user data
      axios.get(`${config.API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      .then(response => {
        setUser(response.data);
      })
      .catch((error) => {
        console.error('Token verification failed:', error.response?.data?.message);
        // Clear token if it's expired or invalid
        localStorage.removeItem('token');
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    try {
      const response = await axios.post(`${config.API_URL}/auth/login`, {
        email: email.trim().toLowerCase(),
        password
      });
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      setUser(user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: getAuthError(error, 'Login failed')
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${config.API_URL}/auth/register`, {
        ...userData,
        name: userData.name.trim(),
        email: userData.email.trim().toLowerCase()
      });
      const { token, user } = response.data;
      localStorage.setItem('token', token);
      setUser(user);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: getAuthError(error, 'Registration failed')
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
