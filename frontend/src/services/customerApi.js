import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '@/store/authSlice.js';

// Get token from localStorage for authenticated requests
const baseQuery = fetchBaseQuery({
  baseUrl: '/api/customers',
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

export const customerApi = createApi({
  reducerPath: 'customerApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Customer'],
  endpoints: (builder) => ({
    // Get all customers
    getCustomers: builder.query({
      query: () => '',
      providesTags: ['Customer'],
    }),
    
    // Get customer by ID
    getCustomer: builder.query({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Customer', id }],
    }),
    
    // Create new customer
    createCustomer: builder.mutation({
      query: (customer) => ({
        url: '',
        method: 'POST',
        body: customer,
      }),
      invalidatesTags: ['Customer'],
    }),
    
    // Update customer
    updateCustomer: builder.mutation({
      query: ({ id, ...customer }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: customer,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Customer', id }, 'Customer'],
    }),
    
    // Delete customer
    deleteCustomer: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Customer'],
    }),
    
    // Search customers
    searchCustomers: builder.query({
      query: (query) => ({
        url: '/search',
        params: { query },
      }),
      providesTags: ['Customer'],
    }),
    
    // Get customers with sales
    getCustomersWithSales: builder.query({
      query: () => '/with-sales',
      providesTags: ['Customer'],
    }),
  }),
});

export const {
  useGetCustomersQuery,
  useGetCustomerQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
  useSearchCustomersQuery,
  useGetCustomersWithSalesQuery,
} = customerApi;