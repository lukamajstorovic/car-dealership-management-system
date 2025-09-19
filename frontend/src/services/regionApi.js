import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { logout } from '@/store/authSlice.js';

const baseQuery = fetchBaseQuery({
  baseUrl: '/api/regions',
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

export const regionApi = createApi({
  reducerPath: 'regionApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Region'],
  endpoints: (builder) => ({
    getRegions: builder.query({
      query: ({ page = 0, size = 10, sortBy = 'name', sortDir = 'asc', search } = {}) => {
        const params = new URLSearchParams({
          page: page.toString(),
          size: size.toString(),
          sortBy,
          sortDir,
        });
        if (search) params.append('search', search);
        return `?${params.toString()}`;
      },
      providesTags: (result) =>
        result?.content
          ? [
              ...result.content.map(({ id }) => ({ type: 'Region', id })),
              { type: 'Region', id: 'LIST' },
            ]
          : [{ type: 'Region', id: 'LIST' }],
    }),
    getRegionsList: builder.query({
      query: () => '/list',
      providesTags: [{ type: 'Region', id: 'LIST' }],
    }),
    getRegionById: builder.query({
      query: (id) => `/${id}`,
      providesTags: (result, error, id) => [{ type: 'Region', id }],
    }),
    createRegion: builder.mutation({
      query: (newRegion) => ({
        url: '',
        method: 'POST',
        body: newRegion,
      }),
      invalidatesTags: [{ type: 'Region', id: 'LIST' }],
    }),
    updateRegion: builder.mutation({
      query: ({ id, ...patch }) => ({
        url: `/${id}`,
        method: 'PUT',
        body: patch,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Region', id },
        { type: 'Region', id: 'LIST' },
      ],
    }),
    deleteRegion: builder.mutation({
      query: (id) => ({
        url: `/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Region', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetRegionsQuery,
  useGetRegionsListQuery,
  useGetRegionByIdQuery,
  useCreateRegionMutation,
  useUpdateRegionMutation,
  useDeleteRegionMutation,
} = regionApi;