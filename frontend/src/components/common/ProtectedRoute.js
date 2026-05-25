import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user } = useSelector(s => s.auth);
  const location = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  if (adminOnly) {
    const roles = Array.isArray(user.roles) ? user.roles : [];
    if (!roles.includes('ROLE_ADMIN')) return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
