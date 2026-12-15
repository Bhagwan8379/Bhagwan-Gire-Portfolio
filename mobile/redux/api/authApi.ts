import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from './baseQuery';

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
}

export interface VoiceLoginResponse {
  success: boolean;
  message: string;
  data: AdminUser;
}

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithAuth,
  tagTypes: ['auth'],
  endpoints: (builder) => ({
    adminLogin: builder.mutation<AdminUser, any>({
      query: (credentials) => ({
        url: '/api/auth/login-admin',
        method: 'POST',
        body: credentials,
      }),
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          // In the response, the data is inside response.data
          // Wait, the client used: transformResponse: data => { localStorage.setItem("Admin", JSON.stringify(data.data)); return data.data }
          // Let's verify the response structure from server/controllers/auth.controller.js:
          // res.status(200).json({ message: "Admin Login Success", data: { _id, name, email } })
          // So RTK query automatically parses it, but we can do transformResponse or handle it in the extraReducers/onQueryStarted.
        } catch (err) {
          console.error('Login error:', err);
        }
      },
    }),

    voiceLoginAdmin: builder.mutation<VoiceLoginResponse, { uri: string }>({
      query: ({ uri }) => {
        const formData = new FormData();
        // React Native file representation in FormData:
        formData.append('audio', {
          uri: uri,
          name: 'voice_login.wav',
          type: 'audio/wav',
        } as any);

        return {
          url: '/api/auth/voice-login-admin',
          method: 'POST',
          body: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        };
      },
    }),

    adminLogout: builder.mutation<any, void>({
      query: () => ({
        url: '/api/auth/logout-admin',
        method: 'POST',
      }),
    }),

    getBiometrics: builder.query<{ success: boolean; voiceSecretSentence: string; hasVoiceReference: boolean }, void>({
      query: () => '/api/auth/get-biometrics',
      providesTags: ['auth'],
    }),

    updateBiometrics: builder.mutation<{ success: boolean; message: string; data: { voiceSecretSentence: string; hasVoiceReference: boolean } }, { voiceSecretSentence?: string; uri?: string }>({
      query: ({ voiceSecretSentence, uri }) => {
        const formData = new FormData();
        if (voiceSecretSentence) {
          formData.append('voiceSecretSentence', voiceSecretSentence);
        }
        if (uri) {
          formData.append('audio', {
            uri: uri,
            name: 'reference.wav',
            type: 'audio/wav',
          } as any);
        }

        return {
          url: '/api/auth/update-biometrics',
          method: 'POST',
          body: formData,
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        };
      },
      invalidatesTags: ['auth'],
    }),

    getVoiceSecretSentence: builder.query<{ success: boolean; voiceSecretSentence: string }, void>({
      query: () => '/api/auth/voice-secret-sentence',
      providesTags: ['auth'],
    }),

    forgotPassword: builder.mutation<{ success: boolean; message: string }, { email: string }>({
      query: (body) => ({
        url: '/api/auth/forgot-password',
        method: 'POST',
        body,
      }),
    }),

    resetPassword: builder.mutation<
      { success: boolean; message: string },
      { email: string; otp: string; newPassword: string }
    >({
      query: (body) => ({
        url: '/api/auth/reset-password',
        method: 'POST',
        body,
      }),
    }),

    changePassword: builder.mutation<
      { success: boolean; message: string },
      { currentPassword: string; newPassword: string }
    >({
      query: (body) => ({
        url: '/api/auth/change-password',
        method: 'POST',
        body,
      }),
    }),
  }),
});

export const {
  useAdminLoginMutation,
  useVoiceLoginAdminMutation,
  useAdminLogoutMutation,
  useGetBiometricsQuery,
  useUpdateBiometricsMutation,
  useGetVoiceSecretSentenceQuery,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useChangePasswordMutation,
} = authApi;
