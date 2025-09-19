import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '@/store/authSlice.js';

const baseQuery = fetchBaseQuery({
  baseUrl: '/api/dealerships',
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
    api.dispatch(logout());
  }
  
  return result;
};

export const dealershipApi = createApi({
  reducerPath: 'dealershipApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Dealership'],
  endpoints: (builder) => ({
    getDealerships: builder.query({
      query: ({ page = 0, size = 10, sortBy = 'name', sortDir = 'asc', search, regionId } = {}) => {
        const params = new URLSearchParams({
          page: page.toString(),
          size: size.toString(),
          sortBy,
          sortDir,
        });
        if (search) params.append('search', search);
        if (regionId) params.append('regionId', regionId.toString());
        return `?${params.toString()}`;
      },
      providesTags: (result) =>
        result?.content
          ? [
              ...result.content.map(({ id }) => ({ type: 'Dealership', id })),
              { type: 'Dealership', id: 'LIST' },
            ]
          : [{ type: 'Dealership', id: 'LIST' }],
    }),
    getDealershipsList: builder.query({
      query: () => '/list',
      providesTags: [{ type: 'Dealership', id: 'LIST' }],
    }),
    getDealershipsByRegion: builder.query({
      query: (regionId) => `/by-region/${regionId}`,
      providesTags: (result, error, regionId) => [{ type: 'Dealership', id: `REGION-${regionId}` }],
    }),
    getDealershipById: builder.query({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Dealership', id }],
    }),
    createDealership: builder.mutation({
      query: (newDealership) => ({
        url: '',
        method: 'POST',
        body: newDealership,
      }),
      invalidatesTags: [{ type: 'Dealership', id: 'LIST' }],
    }),
    updateDealership: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Dealership', id },
        { type: 'Dealership', id: 'LIST' },
      ],
    }),
    deleteDealership: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Dealership', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetDealershipsQuery,
  useGetDealershipsListQuery,
  useGetDealershipsByRegionQuery,
  useGetDealershipByIdQuery,
  useCreateDealershipMutation,
  useUpdateDealershipMutation,
  useDeleteDealershipMutation,
} = dealershipApi;