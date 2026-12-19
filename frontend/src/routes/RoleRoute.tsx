import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import type { UserRole } from '@/types/auth';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_HOME_PATHS } from '@/utils/constants';

export const RoleRoute: React.FC<{ allowedRoles: UserRole[] }> = ({ allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_HOME_PATHS[user.role]} replace />;
  }

  return <Outlet />;
};
