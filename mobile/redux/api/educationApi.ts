import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from './baseQuery';

export interface Education {
  _id: string;
  degree: string;
  stream: string;
  institute: string;
  year: string;
  college?: string;
}

export const educationApi = createApi({
  reducerPath: 'educationApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['education'],
  endpoints: (builder) => ({
    getAllEducation: builder.query<Education[], void>({
      query: () => ({
        url: '/api/education/get-all-education',
        method: 'GET',
      }),
      transformResponse: (data: any) => data.result || [],
      providesTags: ['education'],
    }),

    addEducation: builder.mutation<any, Omit<Education, '_id'>>({
      query: (educationData) => ({
        url: '/api/education/add-education',
        method: 'POST',
        body: educationData,
      }),
      invalidatesTags: ['education'],
    }),

    updateEducation: builder.mutation<any, { id: string; educationData: Partial<Education> }>({
      query: ({ id, educationData }) => ({
        url: `/api/education/update-education/${id}`,
        method: 'PUT',
        body: educationData,
      }),
      invalidatesTags: ['education'],
    }),

    deleteEducation: builder.mutation<any, string>({
      query: (id) => ({
        url: `/api/education/delete-education/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['education'],
    }),
  }),
});

export const {
  useGetAllEducationQuery,
  useAddEducationMutation,
  useUpdateEducationMutation,
  useDeleteEducationMutation,
  useLazyGetAllEducationQuery,
} = educationApi;
