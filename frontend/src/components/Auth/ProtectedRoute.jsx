import React from 'react';
import { Navigate } from 'react-router-dom';
import { Result, Button } from 'antd';
import { useAuth } from '@/hooks/useAuth.js';
import { LoadingSpinner } from '@/components';

export const ProtectedRoute = ({ 
  children, 
  roles,
  requireAuth = true 
}) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  // If authentication is required but user is not authenticated
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  // If user is authenticated but trying to access auth page
  if (!requireAuth && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // If specific roles are required
  if (roles && roles.length > 0 && user) {
    const hasRequiredRole = roles.includes(user.role);
    
    if (!hasRequiredRole) {
      return (
        <Result
          status="403"
          title="403"
          subTitle="Sorry, you are not authorized to access this page."
          extra={
            <Button type="primary" onClick={() => window.history.back()}>
              Go Back
            </Button>
          }
        />
      );
    }
  }

  return <>{children}</>;
};