import { useEffect } from 'react';
import { useGetCurrentUserQuery } from '@/services/authApi.js';
import { useAppDispatch, useAppSelector } from '@/hooks/redux.js';
import { logout, setUser } from '@/store/authSlice.js';
import { LoadingSpinner } from '@/components';

export const AuthValidator = ({ children }) => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, token } = useAppSelector((state) => state.auth);
  
  const {
    data: currentUser,
    error,
    isLoading,
    isError,
  } = useGetCurrentUserQuery(undefined, {
    skip: !isAuthenticated || !token,
  });

  useEffect(() => {
    if (isAuthenticated && token) {
      if (isError && error?.status === 401) {
        // Token is invalid, logout user
        dispatch(logout());
      } else if (currentUser) {
        // Token is valid, update user data
        dispatch(setUser(currentUser));
      }
    }
  }, [currentUser, error, isError, isAuthenticated, token, dispatch]);

  // Show loading spinner while validating token
  if (isAuthenticated && token && isLoading) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
};