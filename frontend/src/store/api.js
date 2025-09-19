import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from './authSlice.js';

const baseQuery = fetchBaseQuery({
  baseUrl: '/api',
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token;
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

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Car'],
  endpoints: (builder) => ({
    getCars: builder.query({
      query: () => '/cars',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Car', id })),
              { type: 'Car', id: 'LIST' },
            ]
          : [{ type: 'Car', id: 'LIST' }],
    }),
    getCarById: builder.query({
      query: (id) => `/cars/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Car', id }],
    }),
    createCar: builder.mutation({
      query: (newCar) => ({
        url: '/cars',
        method: 'POST',
        body: newCar,
      }),
      invalidatesTags: [{ type: 'Car', id: 'LIST' }],
    }),
    updateCar: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/cars/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Car', id },
        { type: 'Car', id: 'LIST' },
      ],
    }),
    deleteCar: builder.mutation({
      query: (id) => ({
        url: `/cars/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Car', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetCarsQuery,
  useGetCarByIdQuery,
  useCreateCarMutation,
  useUpdateCarMutation,
  useDeleteCarMutation,
} = api;