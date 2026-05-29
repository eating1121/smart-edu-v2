import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLES } from '../../utils/constants';

const ROLE_PATHS = {
  [ROLES.TEACHER]: '/teacher',
  [ROLES.STUDENT]: '/student',
  [ROLES.ADMIN]: '/admin',
};

export default function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return null; // Or a loading spinner
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && user?.role && !roles.includes(user.role)) {
    // Redirect to their own dashboard
    const defaultPath = ROLE_PATHS[user.role] || '/';
    return <Navigate to={defaultPath} replace />;
  }

  return children;
}
