import { createApi } from "@reduxjs/toolkit/query/react";
import { createAuthBaseQuery } from "./baseQuery";

export const educationApi = createApi({
    reducerPath: "educationApi",
    baseQuery: createAuthBaseQuery("/api/education"),
    tagTypes: ["education"],
    endpoints: (builder) => ({
        getAllEducation: builder.query({
            query: () => ({
                url: "/get-all-education",
                method: "GET",
            }),
            transformResponse: (data) => data.result,
            providesTags: ["education"],
        }),
        addEducation: builder.mutation({
            query: (educationData) => ({
                url: "/add-education",
                method: "POST",
                body: educationData,
            }),
            invalidatesTags: ["education"],
        }),
        updateEducation: builder.mutation({
            query: ({ id, educationData }) => ({
                url: `/update-education/${id}`,
                method: "PUT",
                body: educationData,
            }),
            invalidatesTags: ["education"],
        }),
        deleteEducation: builder.mutation({
            query: (id) => ({
                url: `/delete-education/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["education"],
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
