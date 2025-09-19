import { configureStore } from '@reduxjs/toolkit';
import { api } from './api.js';
import { authApi } from '@/services/authApi.js';
import { userApi } from '@/services/userApi.js';
import { regionApi } from '@/services/regionApi.js';
import { dealershipApi } from '@/services/dealershipApi.js';
import { customerApi } from '@/services/customerApi.js';
import { salesApi } from '@/services/salesApi.js';
import { carApi } from '@/services/carApi.js';
import authReducer from './authSlice.js';

export const store = configureStore({
  reducer: {
    [api.reducerPath]: api.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [userApi.reducerPath]: userApi.reducer,
    [regionApi.reducerPath]: regionApi.reducer,
    [dealershipApi.reducerPath]: dealershipApi.reducer,
    [customerApi.reducerPath]: customerApi.reducer,
    [salesApi.reducerPath]: salesApi.reducer,
    [carApi.reducerPath]: carApi.reducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      api.middleware, 
      authApi.middleware,
      userApi.middleware,
      regionApi.middleware,
      dealershipApi.middleware,
      customerApi.middleware,
      salesApi.middleware,
      carApi.middleware
    ),
});

