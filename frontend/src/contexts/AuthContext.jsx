import React, { createContext, useState, useEffect, useCallback } from 'react';
import authApi from '../api/authApi';
import userApi from '../api/userApi';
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
      const userData = {
        userId,
        username,
        role,
        expiresIn,
        name: response.data.name,
        email: response.data.email,
      };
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

  const refreshUser = useCallback(async () => {
    const saved = tokenUtil.getUser();
    if (!saved?.userId) return null;
    try {
      const res = await userApi.getUser(saved.userId);
      const data = res?.data || res;
      const updated = {
        ...saved,
        username: data.username ?? saved.username,
        name: data.name ?? saved.name,
        email: data.email ?? saved.email,
        role: data.role ?? saved.role,
      };
      tokenUtil.setUser(updated);
      setUser(updated);
      return updated;
    } catch {
      return saved;
    }
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const saved = tokenUtil.getUser();
    if (!saved?.userId) throw new Error('未登录');
    const res = await userApi.updateUser(saved.userId, payload);
    const data = res?.data || res;
    const updated = {
      ...saved,
      name: data.name ?? saved.name,
      email: data.email ?? saved.email,
      username: data.username ?? saved.username,
    };
    tokenUtil.setUser(updated);
    setUser(updated);
    return updated;
  }, []);

  const deactivateAccount = useCallback(async () => {
    const saved = tokenUtil.getUser();
    if (!saved?.userId) throw new Error('未登录');
    await userApi.updateUser(saved.userId, { status: 0 });
    logout();
  }, [logout]);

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
    refreshUser,
    updateProfile,
    deactivateAccount,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
