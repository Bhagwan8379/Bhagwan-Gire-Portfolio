import { createApi } from "@reduxjs/toolkit/query/react";
import { createAuthBaseQuery } from "./baseQuery";

export const authApi = createApi({
    reducerPath: "authApi",
    baseQuery: createAuthBaseQuery("/api/auth"),
    tagTypes: ["auth", "audit"],
    endpoints: (builder) => ({
        AdminLogin: builder.mutation({
            query: (authData) => ({
                url: "/login-admin",
                method: "POST",
                body: authData,
            }),
            transformResponse: (data) => {
                localStorage.setItem("Admin", JSON.stringify(data.data));
                if (data?.data?.token) {
                    localStorage.setItem("AdminToken", data.data.token);
                }
                return data.data;
            },
            invalidatesTags: ["auth", "audit"],
        }),

        VoiceLoginAdmin: builder.mutation({
            query: (audioData) => {
                const formData = new FormData();
                formData.append("audio", audioData);
                return {
                    url: "/voice-login-admin",
                    method: "POST",
                    body: formData,
                };
            },
            transformResponse: (data) => {
                if (data.success && data.data) {
                    localStorage.setItem("Admin", JSON.stringify(data.data));
                    if (data.data.token) {
                        localStorage.setItem("AdminToken", data.data.token);
                    }
                }
                return data;
            },
            invalidatesTags: ["auth", "audit"],
        }),

        AdminLogout: builder.mutation({
            query: (authData) => ({
                url: "/logout-admin",
                method: "POST",
                body: authData,
            }),
            transformResponse: (data) => {
                localStorage.removeItem("Admin");
                localStorage.removeItem("AdminToken");
                return data.result;
            },
            invalidatesTags: ["auth", "audit"],
        }),

        GetVoiceSecretSentence: builder.query({
            query: () => "/voice-secret-sentence",
            providesTags: ["auth"],
        }),

        GetProfile: builder.query({
            query: () => "/profile",
            transformResponse: (res) => res.data,
            providesTags: ["auth"],
        }),

        UpdateProfile: builder.mutation({
            query: (body) => ({
                url: "/profile",
                method: "PUT",
                body,
            }),
            transformResponse: (res) => {
                if (res?.data) {
                    const prev = JSON.parse(localStorage.getItem("Admin") || "{}");
                    localStorage.setItem("Admin", JSON.stringify({ ...prev, ...res.data }));
                }
                return res;
            },
            invalidatesTags: ["auth", "audit"],
        }),

        ChangePassword: builder.mutation({
            query: (body) => ({
                url: "/change-password",
                method: "POST",
                body,
            }),
            invalidatesTags: ["audit"],
        }),

        GetBiometrics: builder.query({
            query: () => "/get-biometrics",
            providesTags: ["auth"],
        }),

        UpdateBiometrics: builder.mutation({
            query: ({ voiceSecretSentence, audioBlob }) => {
                const formData = new FormData();
                if (voiceSecretSentence) {
                    formData.append("voiceSecretSentence", voiceSecretSentence);
                }
                if (audioBlob) {
                    formData.append("audio", audioBlob, "reference.wav");
                }
                return {
                    url: "/update-biometrics",
                    method: "POST",
                    body: formData,
                };
            },
            invalidatesTags: ["auth", "audit"],
        }),

        GetActivityLogs: builder.query({
            query: (limit = 100) => `/activity-logs?limit=${limit}`,
            transformResponse: (res) => res.result || [],
            providesTags: ["audit"],
        }),

        ClearActivityLogs: builder.mutation({
            query: () => ({
                url: "/activity-logs",
                method: "DELETE",
            }),
            invalidatesTags: ["audit"],
        }),
    }),
});

export const {
    useAdminLoginMutation,
    useVoiceLoginAdminMutation,
    useAdminLogoutMutation,
    useGetVoiceSecretSentenceQuery,
    useGetProfileQuery,
    useUpdateProfileMutation,
    useChangePasswordMutation,
    useGetBiometricsQuery,
    useUpdateBiometricsMutation,
    useGetActivityLogsQuery,
    useClearActivityLogsMutation,
} = authApi;
