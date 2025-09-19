import { useAppSelector, useAppDispatch } from './redux.js';
import { useLoginMutation, useRefreshTokenMutation } from '@/services/authApi.js';
import { setCredentials, logout, setLoading } from '@/store/authSlice.js';
import { message } from 'antd';
import { Role } from '@/types';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const auth = useAppSelector((state) => state.auth);
  
  const [loginMutation] = useLoginMutation();
  const [refreshTokenMutation] = useRefreshTokenMutation();

  const login = async (credentials) => {
    try {
      dispatch(setLoading(true));
      const result = await loginMutation(credentials).unwrap();
      dispatch(setCredentials(result));
      message.success('Login successful!');
      return result;
    } catch (error) {
      const errorMessage = error?.data?.message || 'Login failed';
      message.error(errorMessage);
      throw error;
    } finally {
      dispatch(setLoading(false));
    }
  };

  const logoutUser = () => {
    dispatch(logout());
    message.success('Logged out successfully');
  };

  const refreshToken = async () => {
    try {
      if (!auth.refreshToken) throw new Error('No refresh token');
      
      const result = await refreshTokenMutation(auth.refreshToken).unwrap();
      dispatch(setCredentials(result));
      return result;
    } catch (error) {
      dispatch(logout());
      throw error;
    }
  };

  const hasRole = (role) => {
    return auth.user?.role === role;
  };

  const hasAnyRole = (roles) => {
    return roles.some(role => hasRole(role));
  };

  const isAdmin = () => hasRole(Role.ADMIN);
  const isSalesperson = () => hasRole(Role.SALESPERSON);
  const isCustomer = () => hasRole(Role.CUSTOMER);

  return {
    ...auth,
    login,
    logout: logoutUser,
    refreshToken,
    hasRole,
    hasAnyRole,
    isAdmin,
    isSalesperson,
    isCustomer,
  };
};