import { createApi } from "@reduxjs/toolkit/query/react";
import { createAuthBaseQuery } from "./baseQuery";

export const adminExtendedApi = createApi({
    reducerPath: "adminExtendedApi",
    baseQuery: createAuthBaseQuery("/api"),
    tagTypes: ["publicPortfolio", "skill", "experience", "blog", "testimonial", "certification", "emailLog", "emailTemplate", "whatsappStatus", "whatsappLog", "whatsappTemplate", "whatsappChats", "analytics", "settings", "health"],
    endpoints: (builder) => ({
        // ── Public Aggregated Portfolio Feed (Single Cached Request) ──
        GetPublicPortfolio: builder.query({
            query: () => "/portfolio/public",
            transformResponse: (res) => res.result || null,
            providesTags: ["publicPortfolio"],
        }),
        // ── Skills ──
        GetAllSkills: builder.query({
            query: () => "/skills/get-all",
            transformResponse: (res) => res.result || [],
            providesTags: ["skill"],
        }),
        AddSkill: builder.mutation({
            query: (body) => ({ url: "/skills/add", method: "POST", body }),
            invalidatesTags: ["skill", "health", "publicPortfolio"],
        }),
        UpdateSkill: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/skills/update/${id}`, method: "PUT", body }),
            invalidatesTags: ["skill", "publicPortfolio"],
        }),
        DeleteSkill: builder.mutation({
            query: (id) => ({ url: `/skills/delete/${id}`, method: "DELETE" }),
            invalidatesTags: ["skill", "health", "publicPortfolio"],
        }),

        // ── Experience ──
        GetAllExperience: builder.query({
            query: () => "/experience/get-all",
            transformResponse: (res) => res.result || [],
            providesTags: ["experience"],
        }),
        AddExperience: builder.mutation({
            query: (body) => ({ url: "/experience/add", method: "POST", body }),
            invalidatesTags: ["experience", "health", "publicPortfolio"],
        }),
        UpdateExperience: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/experience/update/${id}`, method: "PUT", body }),
            invalidatesTags: ["experience", "publicPortfolio"],
        }),
        DeleteExperience: builder.mutation({
            query: (id) => ({ url: `/experience/delete/${id}`, method: "DELETE" }),
            invalidatesTags: ["experience", "health", "publicPortfolio"],
        }),

        // ── Blogs ──
        GetAllBlogs: builder.query({
            query: () => "/blogs/get-all",
            transformResponse: (res) => res.result || [],
            providesTags: ["blog"],
        }),
        AddBlog: builder.mutation({
            query: (body) => ({ url: "/blogs/add", method: "POST", body }),
            invalidatesTags: ["blog", "health", "publicPortfolio"],
        }),
        UpdateBlog: builder.mutation({
            query: ({ id, body }) => ({ url: `/blogs/update/${id}`, method: "PUT", body }),
            invalidatesTags: ["blog", "health", "publicPortfolio"],
        }),
        ToggleBlogStatus: builder.mutation({
            query: (id) => ({ url: `/blogs/toggle-status/${id}`, method: "PATCH" }),
            invalidatesTags: ["blog", "health", "publicPortfolio"],
        }),
        DeleteBlog: builder.mutation({
            query: (id) => ({ url: `/blogs/delete/${id}`, method: "DELETE" }),
            invalidatesTags: ["blog", "health", "publicPortfolio"],
        }),

        // ── Testimonials ──
        GetAllTestimonials: builder.query({
            query: () => "/testimonials/get-all",
            transformResponse: (res) => res.result || [],
            providesTags: ["testimonial"],
        }),
        AddTestimonial: builder.mutation({
            query: (body) => ({ url: "/testimonials/add", method: "POST", body }),
            invalidatesTags: ["testimonial", "health", "publicPortfolio"],
        }),
        UpdateTestimonial: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/testimonials/update/${id}`, method: "PUT", body }),
            invalidatesTags: ["testimonial", "publicPortfolio"],
        }),
        DeleteTestimonial: builder.mutation({
            query: (id) => ({ url: `/testimonials/delete/${id}`, method: "DELETE" }),
            invalidatesTags: ["testimonial", "health", "publicPortfolio"],
        }),

        // ── Certifications ──
        GetAllCertifications: builder.query({
            query: () => "/certifications/get-all",
            transformResponse: (res) => res.result || [],
            providesTags: ["certification"],
        }),
        AddCertification: builder.mutation({
            query: (body) => ({ url: "/certifications/add", method: "POST", body }),
            invalidatesTags: ["certification", "health", "publicPortfolio"],
        }),
        UpdateCertification: builder.mutation({
            query: ({ id, body }) => ({ url: `/certifications/update/${id}`, method: "PUT", body }),
            invalidatesTags: ["certification", "publicPortfolio"],
        }),
        ToggleCertificationFeatured: builder.mutation({
            query: (id) => ({ url: `/certifications/toggle-featured/${id}`, method: "PATCH" }),
            invalidatesTags: ["certification", "publicPortfolio"],
        }),
        DeleteCertification: builder.mutation({
            query: (id) => ({ url: `/certifications/delete/${id}`, method: "DELETE" }),
            invalidatesTags: ["certification", "health", "publicPortfolio"],
        }),

        // ── Emails & Templates ──
        SendStudioEmail: builder.mutation({
            query: (body) => ({ url: "/emails/send", method: "POST", body }),
            invalidatesTags: ["emailLog", "health"],
        }),
        GetEmailLogs: builder.query({
            query: () => "/emails/logs",
            transformResponse: (res) => res.result || [],
            providesTags: ["emailLog"],
        }),
        DeleteEmailLog: builder.mutation({
            query: (id) => ({ url: `/emails/logs/${id}`, method: "DELETE" }),
            invalidatesTags: ["emailLog"],
        }),
        GetEmailTemplates: builder.query({
            query: () => "/emails/templates",
            transformResponse: (res) => res.result || [],
            providesTags: ["emailTemplate"],
        }),
        AddEmailTemplate: builder.mutation({
            query: (body) => ({ url: "/emails/templates", method: "POST", body }),
            invalidatesTags: ["emailTemplate"],
        }),
        UpdateEmailTemplate: builder.mutation({
            query: ({ id, ...body }) => ({ url: `/emails/templates/${id}`, method: "PUT", body }),
            invalidatesTags: ["emailTemplate"],
        }),
        DeleteEmailTemplate: builder.mutation({
            query: (id) => ({ url: `/emails/templates/${id}`, method: "DELETE" }),
            invalidatesTags: ["emailTemplate"],
        }),
        GetEmailConfigStatus: builder.query({
            query: () => "/emails/config-status",
        }),

        // ── Analytics ──
        GetAnalyticsSummary: builder.query({
            query: (range = "30d") => `/analytics/summary?range=${range}`,
            transformResponse: (res) => res.result,
            providesTags: ["analytics"],
        }),
        TrackAnalyticsEvent: builder.mutation({
            query: (body) => ({ url: "/analytics/track", method: "POST", body }),
        }),
        SeedSampleAnalytics: builder.mutation({
            query: () => ({ url: "/analytics/seed-sample", method: "POST" }),
            invalidatesTags: ["analytics"],
        }),
        ResetAnalytics: builder.mutation({
            query: () => ({ url: "/analytics/reset", method: "DELETE" }),
            invalidatesTags: ["analytics"],
        }),

        // ── Site Settings, System Health & Backup ──
        GetSiteSettings: builder.query({
            query: () => "/settings",
            transformResponse: (res) => res.result,
            providesTags: ["settings"],
        }),
        UpdateSiteSettings: builder.mutation({
            query: (body) => ({ url: "/settings", method: "PUT", body }),
            invalidatesTags: ["settings", "publicPortfolio"],
        }),
        UpdateResume: builder.mutation({
            query: (formData) => ({ url: "/settings/resume", method: "PUT", body: formData }),
            invalidatesTags: ["settings", "publicPortfolio"],
        }),
        GetSystemHealth: builder.query({
            query: () => "/settings/system-health",
            transformResponse: (res) => res.result,
            providesTags: ["health"],
        }),
        ExportBackup: builder.query({
            query: () => "/settings/export-backup",
        }),

        // ── WhatsApp Web (whatsapp-web.js) ──
        GetWhatsAppStatus: builder.query({
            query: () => "/whatsapp/status",
            transformResponse: (res) => res.result,
            providesTags: ["whatsappStatus"],
        }),
        ConnectWhatsApp: builder.mutation({
            query: () => ({ url: "/whatsapp/connect", method: "POST" }),
            invalidatesTags: ["whatsappStatus"],
        }),
        DisconnectWhatsApp: builder.mutation({
            query: () => ({ url: "/whatsapp/disconnect", method: "POST" }),
            invalidatesTags: ["whatsappStatus", "whatsappChats"],
        }),
        ResetWhatsAppSession: builder.mutation({
            query: () => ({ url: "/whatsapp/reset-session", method: "POST" }),
            invalidatesTags: ["whatsappStatus", "whatsappChats"],
        }),
        SendWhatsAppMessage: builder.mutation({
            query: (body) => ({ url: "/whatsapp/send", method: "POST", body }),
            invalidatesTags: ["whatsappLog", "whatsappChats"],
        }),
        SendBulkWhatsApp: builder.mutation({
            query: (body) => ({ url: "/whatsapp/send-bulk", method: "POST", body }),
            invalidatesTags: ["whatsappLog", "whatsappChats"],
        }),
        GetWhatsAppChats: builder.query({
            query: () => "/whatsapp/chats",
            transformResponse: (res) => res.result || [],
            providesTags: ["whatsappChats"],
        }),
        GetWhatsAppChatMessages: builder.query({
            query: (chatId) => `/whatsapp/messages/${encodeURIComponent(chatId)}`,
            transformResponse: (res) => res.result || [],
        }),
        GetWhatsAppLogs: builder.query({
            query: () => "/whatsapp/logs",
            transformResponse: (res) => res.result || [],
            providesTags: ["whatsappLog"],
        }),
        DeleteWhatsAppLog: builder.mutation({
            query: (id) => ({ url: `/whatsapp/logs/${id}`, method: "DELETE" }),
            invalidatesTags: ["whatsappLog"],
        }),
        GetWhatsAppTemplates: builder.query({
            query: () => "/whatsapp/templates",
            transformResponse: (res) => res.result || [],
            providesTags: ["whatsappTemplate"],
        }),
        AddWhatsAppTemplate: builder.mutation({
            query: (body) => ({ url: "/whatsapp/templates", method: "POST", body }),
            invalidatesTags: ["whatsappTemplate"],
        }),
        DeleteWhatsAppTemplate: builder.mutation({
            query: (id) => ({ url: `/whatsapp/templates/${id}`, method: "DELETE" }),
            invalidatesTags: ["whatsappTemplate"],
        }),
    }),
});

export const {
    useGetPublicPortfolioQuery,
    useGetAllSkillsQuery,
    useAddSkillMutation,
    useUpdateSkillMutation,
    useDeleteSkillMutation,
    useGetAllExperienceQuery,
    useAddExperienceMutation,
    useUpdateExperienceMutation,
    useDeleteExperienceMutation,
    useGetAllBlogsQuery,
    useAddBlogMutation,
    useUpdateBlogMutation,
    useToggleBlogStatusMutation,
    useDeleteBlogMutation,
    useGetAllTestimonialsQuery,
    useAddTestimonialMutation,
    useUpdateTestimonialMutation,
    useDeleteTestimonialMutation,
    useGetAllCertificationsQuery,
    useAddCertificationMutation,
    useUpdateCertificationMutation,
    useToggleCertificationFeaturedMutation,
    useDeleteCertificationMutation,
    useSendStudioEmailMutation,
    useGetEmailLogsQuery,
    useDeleteEmailLogMutation,
    useGetEmailTemplatesQuery,
    useAddEmailTemplateMutation,
    useUpdateEmailTemplateMutation,
    useDeleteEmailTemplateMutation,
    useGetEmailConfigStatusQuery,
    useGetAnalyticsSummaryQuery,
    useTrackAnalyticsEventMutation,
    useSeedSampleAnalyticsMutation,
    useResetAnalyticsMutation,
    useGetSiteSettingsQuery,
    useUpdateSiteSettingsMutation,
    useUpdateResumeMutation,
    useGetSystemHealthQuery,
    useLazyExportBackupQuery,
    useGetWhatsAppStatusQuery,
    useConnectWhatsAppMutation,
    useDisconnectWhatsAppMutation,
    useResetWhatsAppSessionMutation,
    useSendWhatsAppMessageMutation,
    useSendBulkWhatsAppMutation,
    useGetWhatsAppChatsQuery,
    useLazyGetWhatsAppChatMessagesQuery,
    useGetWhatsAppLogsQuery,
    useDeleteWhatsAppLogMutation,
    useGetWhatsAppTemplatesQuery,
    useAddWhatsAppTemplateMutation,
    useDeleteWhatsAppTemplateMutation,
} = adminExtendedApi;
