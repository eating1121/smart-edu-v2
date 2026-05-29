import React, { createContext, useState, useEffect, useCallback } from 'react';
import authApi from '../api/authApi';
import { tokenUtil } from '../utils/token';
import { ROLES } from '../utils/constants';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => tokenUtil.getUser());
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  // On mount, check if token exists and validate
  useEffect(() => {
    const initAuth = async () => {
      const token = tokenUtil.getToken();
      const savedUser = tokenUtil.getUser();
      if (token && savedUser) {
        setUser(savedUser);
      }
      setInitializing(false);
    };
    initAuth();
  }, []);

  const login = useCallback(async (username, password) => {
    setLoading(true);
    try {
      const response = await authApi.login(username, password);
      const { token, userId, role, expiresIn } = response.data;
      const userData = { userId, username, role, expiresIn };
      tokenUtil.setToken(token);
      tokenUtil.setUser(userData);
      setUser(userData);
      return userData;
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (data) => {
    setLoading(true);
    try {
      await authApi.register(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    tokenUtil.clear();
    setUser(null);
    window.location.href = '/login';
  }, []);

  const isTeacher = user?.role === ROLES.TEACHER;
  const isStudent = user?.role === ROLES.STUDENT;
  const isAdmin = user?.role === ROLES.ADMIN;

  const value = {
    user,
    loading,
    initializing,
    isAuthenticated: !!user,
    isTeacher,
    isStudent,
    isAdmin,
    login,
    register,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
