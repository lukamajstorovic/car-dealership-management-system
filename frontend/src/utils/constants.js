export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';
export const APP_TITLE = import.meta.env.VITE_APP_TITLE || 'Autosalon';

export const ROUTES = {
  HOME: '/',
  CARS: '/cars',
  CAR_DETAILS: '/cars/:id',
  ADD_CAR: '/cars/add',
  EDIT_CAR: '/cars/:id/edit',
  USERS: '/users',
  EMPLOYEES: '/employees',
  EMPLOYEE_DETAILS: '/employees/:id',
  DEALERSHIPS: '/dealerships',
  DEALERSHIP_DETAILS: '/dealerships/:id',
  REGIONS: '/regions',
  REGION_DETAILS: '/regions/:id',
  LOGIN_SESSIONS: '/login-sessions',
  SALES: '/sales',
  CREATE_SALE: '/sales/create',
  SALES_ANALYTICS: '/sales/analytics',
  SALES_HISTORY: '/sales/history',
  LEAVE_REQUESTS: '/leave-requests',
  CREATE_LEAVE_REQUEST: '/leave-requests/create',
  LEAVE_REQUEST_DETAILS: '/leave-requests/:id',
  QUOTA_MANAGEMENT: '/kvote',
  QUOTA_PERFORMANCE: '/kvote/performanse',
};