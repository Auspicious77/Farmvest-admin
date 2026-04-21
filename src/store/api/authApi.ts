import { api } from '../services/api';
import {
  User,
  LoginCredentials,
  RegisterData,
  RegisterResponse,
  VerifyEmailData,
  ForgotPasswordData,
  ResetPasswordData,
  AuthResponse,
} from '@/types/auth.types';
import { ApiResponse } from '@/types/common.types';
import * as SecureStore from 'expo-secure-store';

/**
 * Auth API
 * RTK Query endpoints for authentication
 */

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Login
    login: builder.mutation<AuthResponse, LoginCredentials>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      transformResponse: (response: ApiResponse<AuthResponse>) => response.data!,
      invalidatesTags: ['Auth', 'User'],
    }),

    // Register
    register: builder.mutation<RegisterResponse, RegisterData>({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
      transformResponse: (response: ApiResponse<RegisterResponse>) => response.data!,
    }),

    // Verify Email
    verifyEmail: builder.mutation<AuthResponse, VerifyEmailData>({
      query: (data) => ({
        url: '/auth/verify-email',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<AuthResponse>) => response.data!,
    }),

    // Resend Verification Email
    resendVerificationEmail: builder.mutation<ApiResponse, { email: string }>({
      query: (data) => ({
        url: '/auth/resend-verification',
        method: 'POST',
        body: data,
      }),
    }),

    // Forgot Password
    forgotPassword: builder.mutation<ApiResponse, ForgotPasswordData>({
      query: (data) => ({
        url: '/auth/forgot-password',
        method: 'POST',
        body: data,
      }),
    }),

    // Reset Password
    resetPassword: builder.mutation<ApiResponse, ResetPasswordData>({
      query: ({ token, ...data }) => ({
        url: `/auth/reset-password/${token}`,
        method: 'POST',
        body: data,
      }),
    }),

    // Get Current User
    getCurrentUser: builder.query<User, void>({
      query: () => '/auth/me',
      transformResponse: (response: ApiResponse<{ user: User }>) => response.data!.user,
      providesTags: ['User'],
    }),

    // Refresh Token
    refreshToken: builder.mutation<{ accessToken: string }, { refreshToken: string }>({
      query: (data) => ({
        url: '/auth/refresh',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<{ accessToken: string }>) => response.data!,
    }),

    // Logout
    logout: builder.mutation<ApiResponse, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['Auth', 'User', 'Wallet', 'Investments', 'Notifications'],
    }),

    // Change Password
    changePassword: builder.mutation<
      ApiResponse,
      { currentPassword: string; newPassword: string }
    >({
      query: (data) => ({
        url: '/auth/change-password',
        method: 'PUT',
        body: data,
      }),
    }),

    // Set Transaction PIN (first time)
    setTransactionPin: builder.mutation<ApiResponse, { pin: string }>({
      query: (data) => ({
        url: '/users/set-transaction-pin',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),

    // Change Transaction PIN (when already set)
    changeTransactionPin: builder.mutation<ApiResponse, { currentPin: string; newPin: string }>({
      query: (data) => ({
        url: '/users/change-transaction-pin',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),

    // Verify Transaction PIN
    verifyTransactionPin: builder.mutation<ApiResponse, { pin: string }>({
      query: (data) => ({
        url: '/auth/verify-pin',
        method: 'POST',
        body: data,
      }),
    }),
  }),
  overrideExisting: true, // Changed from false to true to allow hot reload
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useVerifyEmailMutation,
  useResendVerificationEmailMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetCurrentUserQuery,
  useLazyGetCurrentUserQuery,
  useRefreshTokenMutation,
  useLogoutMutation,
  useChangePasswordMutation,
  useSetTransactionPinMutation,
  useChangeTransactionPinMutation,
  useVerifyTransactionPinMutation,
} = authApi;
