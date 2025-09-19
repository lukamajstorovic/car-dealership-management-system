import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '@/store/authSlice.js';

// Get token from localStorage for authenticated requests
const baseQuery = fetchBaseQuery({
  baseUrl: '/api/cars',
  prepareHeaders: (headers, { getState }) => {
    // Get token from auth state or localStorage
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
    // Token is invalid/expired, logout user
    api.dispatch(logout());
  }
  
  return result;
};

export const carApi = createApi({
  reducerPath: 'carApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Car'],
  endpoints: (builder) => ({
    // Get all cars with optional filters
    getCars: builder.query({
      query: (params) => ({
        url: '',
        params: params || {},
      }),
      providesTags: ['Car'],
    }),
    
    // Get car by ID
    getCar: builder.query({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Car', id }],
    }),
    
    // Create new car
    createCar: builder.mutation({
      query: (car) => ({
        url: '',
        method: 'POST',
        body: car,
      }),
      invalidatesTags: ['Car'],
    }),
    
    // Update car
    updateCar: builder.mutation({
      query: ({ id, ...car }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: car,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Car', id }, 'Car'],
    }),
    
    // Delete car
    deleteCar: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Car'],
    }),
    
    // Sales-related endpoints
    
    // Get available cars with optional dealership filter
    getAvailableCars: builder.query({
      query: (params) => ({
        url: '/available',
        params: params || {},
      }),
      providesTags: ['Car'],
    }),
    
    // Get cars by status
    getCarsByStatus: builder.query({
      query: (status) => `/status/${status}`,
      providesTags: ['Car'],
    }),
    
    // Get cars by dealership
    getCarsByDealership: builder.query({
      query: (dealershipId) => `/dealership/${dealershipId}`,
      providesTags: ['Car'],
    }),
    
    // Get available cars by dealership
    getAvailableCarsByDealership: builder.query({
      query: (dealershipId) => `/dealership/${dealershipId}/available`,
      providesTags: ['Car'],
    }),
    
    // Update car status
    updateCarStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/${id}/status`,
        method: 'PATCH',
        params: { status },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Car', id }, 'Car'],
    }),
    
    // Search cars with filters
    searchCars: builder.query({
      query: (filters) => ({
        url: '/search',
        params: filters,
      }),
      providesTags: ['Car'],
    }),
    
    // Get car statistics
    getCarStatistics: builder.query({
      query: () => '/statistics',
      providesTags: ['Car'],
    }),
  }),
});

export const {
  useGetCarsQuery,
  useGetCarQuery,
  useCreateCarMutation,
  useUpdateCarMutation,
  useDeleteCarMutation,
  useGetAvailableCarsQuery,
  useGetCarsByStatusQuery,
  useGetCarsByDealershipQuery,
  useGetAvailableCarsByDealershipQuery,
  useUpdateCarStatusMutation,
  useSearchCarsQuery,
  useGetCarStatisticsQuery,
} = carApi;