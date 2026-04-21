import { api } from '../services/api';
import { Notification, NotificationPreferences } from '@/types/notification.types';
import { ApiResponse, PaginatedResponse } from '@/types/common.types';

/**
 * Notifications API
 * RTK Query endpoints for notification operations
 */

export const notificationsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get All Notifications
    getNotifications: builder.query<
      PaginatedResponse<Notification>,
      { page?: number; limit?: number; read?: boolean }
    >({
      query: (params) => ({
        url: '/notifications',
        params,
      }),
      transformResponse: (response: ApiResponse<{
        notifications: Notification[];
        unreadCount: number;
        pagination: any;
      }>) => ({
        data: response.data!.notifications,
        pagination: response.data!.pagination,
      }),
      providesTags: ['Notifications'],
    }),

    // Get Notification by ID
    getNotification: builder.query<Notification, string>({
      query: (id) => `/notifications/${id}`,
      transformResponse: (response: ApiResponse<{ notification: Notification }>) =>
        response.data!.notification,
      providesTags: (result, error, id) => [{ type: 'Notifications', id }],
    }),

    // Get Unread Count
    getUnreadCount: builder.query<number, void>({
      query: () => '/notifications/unread-count',
      transformResponse: (response: ApiResponse<{ count: number }>) => response.data!.count,
      providesTags: ['Notifications'],
    }),

    // Mark Notification as Read
    markAsRead: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `/notifications/${id}/read`,
        method: 'PUT',
      }),
      invalidatesTags: ['Notifications'],
    }),

    // Mark All as Read
    markAllAsRead: builder.mutation<ApiResponse, void>({
      query: () => ({
        url: '/notifications/mark-all-read',
        method: 'PUT',
      }),
      invalidatesTags: ['Notifications'],
    }),

    // Delete Notification
    deleteNotification: builder.mutation<ApiResponse, string>({
      query: (id) => ({
        url: `/notifications/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Notifications'],
    }),

    // Delete All Notifications
    deleteAllNotifications: builder.mutation<ApiResponse, void>({
      query: () => ({
        url: '/notifications',
        method: 'DELETE',
      }),
      invalidatesTags: ['Notifications'],
    }),

    // Get Notification Preferences
    getNotificationPreferences: builder.query<NotificationPreferences, void>({
      query: () => '/notifications/preferences',
      transformResponse: (response: ApiResponse<{ preferences: NotificationPreferences }>) =>
        response.data!.preferences,
    }),

    // Update Notification Preferences
    updateNotificationPreferences: builder.mutation<ApiResponse, Partial<NotificationPreferences>>({
      query: (preferences) => ({
        url: '/notifications/preferences',
        method: 'PUT',
        body: preferences,
      }),
    }),

    // Register Device for Push Notifications
    registerDevice: builder.mutation<ApiResponse, { token: string; platform: 'ios' | 'android' }>({
      query: (data) => ({
        url: '/notifications/register-device',
        method: 'POST',
        body: data,
      }),
    }),

    // Unregister Device
    unregisterDevice: builder.mutation<ApiResponse, { token: string }>({
      query: (data) => ({
        url: '/notifications/unregister-device',
        method: 'POST',
        body: data,
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetNotificationsQuery,
  useLazyGetNotificationsQuery,
  useGetNotificationQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
  useDeleteNotificationMutation,
  useDeleteAllNotificationsMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
  useRegisterDeviceMutation,
  useUnregisterDeviceMutation,
} = notificationsApi;
