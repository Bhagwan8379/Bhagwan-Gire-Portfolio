import { createApi } from "@reduxjs/toolkit/query/react";
import { createAuthBaseQuery } from "./baseQuery";

export const contactApi = createApi({
    reducerPath: "contactApi",
    baseQuery: createAuthBaseQuery("/api/contact"),
    tagTypes: ["contact"],
    endpoints: (builder) => ({
        GetAllMessages: builder.query({
            query: () => ({
                url: "/get-all-messages",
                method: "GET",
            }),
            transformResponse: (data) => data.result,
            providesTags: ["contact"],
        }),
        SendMessage: builder.mutation({
            query: (contactData) => ({
                url: "/send-message",
                method: "POST",
                body: contactData,
            }),
            invalidatesTags: ["contact"],
        }),
        UpdateMessageStatus: builder.mutation({
            query: ({ id, ...body }) => ({
                url: `/update-status/${id}`,
                method: "PATCH",
                body,
            }),
            invalidatesTags: ["contact"],
        }),
        ReplyToMessage: builder.mutation({
            query: ({ id, subject, body }) => ({
                url: `/reply/${id}`,
                method: "POST",
                body: { subject, body },
            }),
            invalidatesTags: ["contact"],
        }),
        MarkAllMessagesRead: builder.mutation({
            query: () => ({
                url: "/mark-all-read",
                method: "POST",
            }),
            invalidatesTags: ["contact"],
        }),
        DeleteMessage: builder.mutation({
            query: (id) => ({
                url: `/delete-messages/${id}`,
                method: "DELETE",
            }),
            invalidatesTags: ["contact"],
        }),
        BulkDeleteMessages: builder.mutation({
            query: (ids) => ({
                url: "/bulk-delete",
                method: "POST",
                body: { ids },
            }),
            invalidatesTags: ["contact"],
        }),
    }),
});

export const {
    useDeleteMessageMutation,
    useGetAllMessagesQuery,
    useSendMessageMutation,
    useUpdateMessageStatusMutation,
    useReplyToMessageMutation,
    useMarkAllMessagesReadMutation,
    useBulkDeleteMessagesMutation,
    useLazyGetAllMessagesQuery,
} = contactApi;
