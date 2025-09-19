import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '@/store/authSlice.js';

const baseQuery = fetchBaseQuery({
  baseUrl: '/api/users',
  prepareHeaders: (headers, { getState }) => {
    const state = getState();
    const token = state.auth?.token || localStorage.getItem('token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  let result = await baseQuery(args, api, extraOptions);
  
  if (result.error && result.error.status === 401) {
    api.dispatch(logout());
  }
  
  return result;
};

export const userApi = createApi({
  reducerPath: 'userApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['User'],
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: ({ page = 0, size = 10, sortBy = 'id', sortDir = 'asc' } = {}) => 
        `?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`,
      providesTags: ['User'],
    }),
    getUserById: builder.query({
      query: (id) => `/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'User', id }],
    }),
    updateUser: builder.mutation({
      query: ({ id, data }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'User', id },
        'User',
      ],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
    }),
    toggleUserStatus: builder.mutation({
      query: (id) => ({
        url: `/${id}/toggle-status`,
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'User', id },
        'User',
      ],
    }),
    // Employee endpoints
    getEmployees: builder.query({
      query: ({ page = 0, size = 10, sortBy = 'firstName', sortDir = 'asc' } = {}) => 
        `/employees?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`,
      providesTags: ['User'],
    }),
    getEmployeesByDealership: builder.query({
      query: (dealershipId) => `/employees/by-dealership/${dealershipId}`,
      providesTags: (_result, _error, dealershipId) => [{ type: 'User', id: `DEALERSHIP-${dealershipId}` }],
    }),
    getEmployeesByManager: builder.query({
      query: (managerId) => `/employees/by-manager/${managerId}`,
      providesTags: (_result, _error, managerId) => [{ type: 'User', id: `MANAGER-${managerId}` }],
    }),
    createEmployee: builder.mutation({
      query: (newEmployee) => ({
        url: '',
        method: 'POST',
        body: newEmployee,
      }),
      invalidatesTags: ['User'],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useToggleUserStatusMutation,
  useGetEmployeesQuery,
  useGetEmployeesByDealershipQuery,
  useGetEmployeesByManagerQuery,
  useCreateEmployeeMutation,
} = userApi;