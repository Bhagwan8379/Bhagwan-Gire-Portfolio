import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from './baseQuery';

export interface Project {
  _id: string;
  name: string;
  desc: string;
  technology: string[];
  hero: string; // Cloudinary URL
  onlineLink: string;
}

export const projectApi = createApi({
  reducerPath: 'projectApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['project'],
  endpoints: (builder) => ({
    getAllProjects: builder.query<Project[], void>({
      query: () => ({
        url: '/api/projects/get-all-projects',
        method: 'GET',
      }),
      transformResponse: (data: any) => data.result || [],
      providesTags: ['project'],
    }),

    addProject: builder.mutation<any, FormData>({
      query: (formData) => ({
        url: '/api/projects/add-projects',
        method: 'POST',
        body: formData,
        // Let RTK Query automatically determine content-type boundary for FormData
      }),
      invalidatesTags: ['project'],
    }),

    updateProject: builder.mutation<any, { id: string; formData: FormData }>({
      query: ({ id, formData }) => ({
        url: `/api/projects/update-project/${id}`,
        method: 'PUT',
        body: formData,
      }),
      invalidatesTags: ['project'],
    }),

    deleteProject: builder.mutation<any, string>({
      query: (id) => ({
        url: `/api/projects/delete-project/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['project'],
    }),
  }),
});

export const {
  useGetAllProjectsQuery,
  useAddProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useLazyGetAllProjectsQuery,
} = projectApi;
