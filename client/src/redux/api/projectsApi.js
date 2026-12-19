import { createApi } from "@reduxjs/toolkit/query/react";
import { createAuthBaseQuery } from "./baseQuery";

export const projectApi = createApi({
    reducerPath: "projectApi",
    baseQuery: createAuthBaseQuery("/api/projects"),
    tagTypes: ["project"],
    endpoints: (builder) => ({
        GetAllProjects: builder.query({
            query: () => ({
                url: "/get-all-projects",
                method: "GET",
            }),
            transformResponse: (data) => data.result,
            providesTags: ["project"],
        }),
        AddProjects: builder.mutation({
            query: (projectData) => ({
                url: "/add-projects",
                method: "POST",
                body: projectData,
            }),
            invalidatesTags: ["project"],
        }),
        UpdateProjects: builder.mutation({
            query: ({ id, projectData }) => ({
                url: `/update-project/${id}`,
                method: "PUT",
                body: projectData,
            }),
            invalidatesTags: ["project"],
        }),
        ToggleProjectFeatured: builder.mutation({
            query: (id) => ({
                url: `/toggle-featured/${id}`,
                method: "PATCH",
            }),
            invalidatesTags: ["project"],
        }),
        DeleteProjects: builder.mutation({
            query: (id) => ({
                url: `/delete-project/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["project"],
        }),
        BulkDeleteProjects: builder.mutation({
            query: (ids) => ({
                url: "/bulk-delete",
                method: "POST",
                body: { ids },
            }),
            invalidatesTags: ["project"],
        }),
    }),
});

export const {
    useGetAllProjectsQuery,
    useDeleteProjectsMutation,
    useAddProjectsMutation,
    useUpdateProjectsMutation,
    useToggleProjectFeaturedMutation,
    useBulkDeleteProjectsMutation,
    useLazyGetAllProjectsQuery,
} = projectApi;
