import React from 'react';
import { useAuth } from '@/hooks/useAuth';

export const RoleGuard = ({
  children,
  roles = [],
  fallback = null,
  requireAll = false,
}) => {
  const { user } = useAuth();

  if (!user || !roles.length) {
    return <>{children}</>;
  }

  const hasAccess = requireAll
    ? roles.every(role => user.role === role) // User must have all roles (unlikely in this system)
    : roles.includes(user.role); // User must have any of the specified roles

  return hasAccess ? <>{children}</> : <>{fallback}</>;
};