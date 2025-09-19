import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '@/store/authSlice.js';

// Get token from localStorage for authenticated requests
const baseQuery = fetchBaseQuery({
  baseUrl: '/api/sales',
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

export const salesApi = createApi({
  reducerPath: 'salesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Sale'],
  endpoints: (builder) => ({
    // Get all sales
    getSales: builder.query({
      query: () => '',
      providesTags: ['Sale'],
    }),
    
    // Get sale by ID
    getSale: builder.query({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Sale', id }],
    }),
    
    // Create new sale
    createSale: builder.mutation({
      query: (sale) => ({
        url: '',
        method: 'POST',
        body: sale,
      }),
      invalidatesTags: ['Sale'],
    }),
    
    // Update sale
    updateSale: builder.mutation({
      query: ({ id, ...sale }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: sale,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Sale', id }, 'Sale'],
    }),
    
    // Delete sale
    deleteSale: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Sale'],
    }),
    
    // Get sales by employee
    getSalesByEmployee: builder.query({
      query: (employeeId) => `/employee/${employeeId}`,
      providesTags: ['Sale'],
    }),
    
    // Get sales by dealership
    getSalesByDealership: builder.query({
      query: (dealershipId) => `/dealership/${dealershipId}`,
      providesTags: ['Sale'],
    }),
    
    // Get sales by customer
    getSalesByCustomer: builder.query({
      query: (customerId) => `/customer/${customerId}`,
      providesTags: ['Sale'],
    }),
    
    // Get sales in date range
    getSalesInDateRange: builder.query({
      query: ({ startDate, endDate }) => ({
        url: '/date-range',
        params: { startDate, endDate },
      }),
      providesTags: ['Sale'],
    }),
    
    // Analytics endpoints
    
    // Get total sales analytics
    getTotalSalesAnalytics: builder.query({
      query: () => '/analytics/totals',
      providesTags: ['Sale'],
    }),
    
    // Get employee performance
    getEmployeePerformance: builder.query({
      query: (employeeId) => `/analytics/employee/${employeeId}`,
      providesTags: ['Sale'],
    }),
    
    // Get dealership performance
    getDealershipPerformance: builder.query({
      query: (dealershipId) => `/analytics/dealership/${dealershipId}`,
      providesTags: ['Sale'],
    }),
  }),
});

export const {
  useGetSalesQuery,
  useGetSaleQuery,
  useCreateSaleMutation,
  useUpdateSaleMutation,
  useDeleteSaleMutation,
  useGetSalesByEmployeeQuery,
  useGetSalesByDealershipQuery,
  useGetSalesByCustomerQuery,
  useGetSalesInDateRangeQuery,
  useGetTotalSalesAnalyticsQuery,
  useGetEmployeePerformanceQuery,
  useGetDealershipPerformanceQuery,
} = salesApi;