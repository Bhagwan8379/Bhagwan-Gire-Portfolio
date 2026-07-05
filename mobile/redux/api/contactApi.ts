import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from './baseQuery';

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  message: string;
  createdAt?: string;
}

export const contactApi = createApi({
  reducerPath: 'contactApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['contact'],
  endpoints: (builder) => ({
    getAllMessages: builder.query<ContactMessage[], void>({
      query: () => ({
        url: '/api/contact/get-all-messages',
        method: 'GET',
      }),
      transformResponse: (data: any) => data.result || [],
      providesTags: ['contact'],
    }),

    sendMessage: builder.mutation<any, Omit<ContactMessage, '_id'>>({
      query: (messageData) => ({
        url: '/api/contact/send-message',
        method: 'POST',
        body: messageData,
      }),
      invalidatesTags: ['contact'],
    }),

    deleteMessage: builder.mutation<any, string>({
      query: (id) => ({
        url: `/api/contact/delete-messages/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['contact'],
    }),
  }),
});

export const {
  useGetAllMessagesQuery,
  useSendMessageMutation,
  useDeleteMessageMutation,
  useLazyGetAllMessagesQuery,
} = contactApi;
