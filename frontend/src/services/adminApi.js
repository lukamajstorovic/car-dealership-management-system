import { api } from "@/store/api.js";

export const adminApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // System Statistics
    getSystemStats: builder.query({
      query: () => "/admin/stats",
      providesTags: ["SystemStats"],
    }),

    // Recent Activities
    getRecentActivities: builder.query({
      query: (params = {}) => ({
        url: "/admin/activities",
        params: {
          page: params.page || 0,
          size: params.size || 10,
        },
      }),
      providesTags: ["Activities"],
    }),

    // System Alerts
    getSystemAlerts: builder.query({
      query: () => "/admin/alerts",
      providesTags: ["SystemAlerts"],
    }),

    // User Sessions
    getActiveSessions: builder.query({
      query: () => "/admin/sessions",
      providesTags: ["Sessions"],
    }),

    // Bulk user operations
    bulkUpdateUsers: builder.mutation({
      query: ({ userIds, updates }) => ({
        url: "/admin/users/bulk",
        method: "PATCH",
        body: { userIds, updates },
      }),
      invalidatesTags: ["User", "SystemStats"],
    }),

    // System configuration
    getSystemConfig: builder.query({
      query: () => "/admin/config",
      providesTags: ["SystemConfig"],
    }),

    updateSystemConfig: builder.mutation({
      query: (config) => ({
        url: "/admin/config",
        method: "PUT",
        body: config,
      }),
      invalidatesTags: ["SystemConfig"],
    }),

    // Security reports
    generateSecurityReport: builder.mutation({
      query: () => ({
        url: "/admin/security/report",
        method: "POST",
      }),
    }),

    // Database backup
    triggerDatabaseBackup: builder.mutation({
      query: () => ({
        url: "/admin/backup",
        method: "POST",
      }),
    }),

    // Login History endpoints
    getLoginHistory: builder.query({
      query: (params = {}) => ({
        url: "/admin/login-history",
        params: {
          username: params.username,
          loginType: params.loginType,
          hours: params.hours,
          page: params.page || 0,
          size: params.size || 20,
        },
      }),
      providesTags: (result, error, arg) => [
        {
          type: "LoginHistory",
          id: `${arg.username}-${arg.loginType}-${arg.hours}-${arg.page}`,
        },
        "LoginHistory",
      ],
    }),

    getUserLoginHistory: builder.query({
      query: ({ userId, page = 0, size = 20 }) => ({
        url: `/admin/login-history/${userId}`,
        params: { page, size },
      }),
      providesTags: ["LoginHistory"],
    }),

    getSecurityAnalysis: builder.query({
      query: (params = {}) => ({
        url: "/admin/security/analysis",
        params: {
          hours: params.hours || 24,
        },
      }),
      providesTags: (result, error, arg) => [
        { type: "SecurityAnalysis", id: `hours-${arg.hours}` },
        "SecurityAnalysis",
      ],
    }),

    getFailedLogins: builder.query({
      query: (params = {}) => ({
        url: "/admin/security/failed-logins",
        params: {
          hours: params.hours || 24,
          page: params.page || 0,
          size: params.size || 20,
        },
      }),
      providesTags: (result, error, arg) => [
        { type: "FailedLogins", id: `${arg.hours}-${arg.page}` },
        "FailedLogins",
        "LoginHistory",
      ],
    }),

    getSuspiciousIPs: builder.query({
      query: (params = {}) => ({
        url: "/admin/security/suspicious-ips",
        params: {
          hours: params.hours || 24,
          threshold: params.threshold || 5,
        },
      }),
      providesTags: (result, error, arg) => [
        { type: "SuspiciousIPs", id: `${arg.hours}-${arg.threshold}` },
        "SuspiciousIPs",
        "SecurityAnalysis",
      ],
    }),
  }),
});

export const {
  useGetSystemStatsQuery,
  useGetRecentActivitiesQuery,
  useGetSystemAlertsQuery,
  useGetActiveSessionsQuery,
  useBulkUpdateUsersMutation,
  useGetSystemConfigQuery,
  useUpdateSystemConfigMutation,
  useGenerateSecurityReportMutation,
  useTriggerDatabaseBackupMutation,
  useGetLoginHistoryQuery,
  useGetUserLoginHistoryQuery,
  useGetSecurityAnalysisQuery,
  useGetFailedLoginsQuery,
  useGetSuspiciousIPsQuery,
} = adminApi;
