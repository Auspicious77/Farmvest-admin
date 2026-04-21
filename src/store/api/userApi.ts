import { api } from '../services/api';
import { User } from '@/types/auth.types';
import { ApiResponse } from '@/types/common.types';

/**
 * User API
 * RTK Query endpoints for user profile and KYC operations
 */

export const userApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get User Profile
    getUserProfile: builder.query<User, void>({
      query: () => '/users/profile',
      transformResponse: (response: ApiResponse<{ user: User }>) => response.data!.user,
      providesTags: ['User'],
    }),

    // Update Profile
    updateProfile: builder.mutation<
      User,
      {
        firstName?: string;
        lastName?: string;
        phoneNumber?: string;
        address?: string;
        dateOfBirth?: string;
      }
    >({
      query: (data) => ({
        url: '/users/profile',
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: ApiResponse<{ user: User }>) => response.data!.user,
      invalidatesTags: ['User'],
    }),

    // Upload Profile Picture
    uploadProfilePicture: builder.mutation<{ profilePicture: string }, FormData>({
      query: (formData) => ({
        url: '/users/profile-picture',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (response: ApiResponse<{ profilePicture: string }>) => response.data!,
      invalidatesTags: ['User'],
    }),

    // Submit KYC
    submitKYC: builder.mutation<
      ApiResponse,
      {
        bvn?: string;
        nin?: string;
        idType?: string;
        idNumber?: string;
        idDocument?: FormData;
      }
    >({
      query: (data) => ({
        url: '/users/kyc',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),

    // Get KYC Status
    getKYCStatus: builder.query<
      {
        kycStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
        walletTier: 'basic' | 'verified';
        bvnVerified: boolean;
        ninVerified: boolean;
        rejectionReason?: string;
      },
      void
    >({
      query: () => '/users/kyc/status',
      transformResponse: (
        response: ApiResponse<{
          kycStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
          walletTier: 'basic' | 'verified';
          bvnVerified: boolean;
          ninVerified: boolean;
          rejectionReason?: string;
        }>
      ) => response.data!,
      providesTags: ['User'],
    }),

    // Verify BVN
    verifyBVN: builder.mutation<ApiResponse, { bvn: string; dateOfBirth: string }>({
      query: (data) => ({
        url: '/users/kyc/verify-bvn',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),

    // Verify NIN
    verifyNIN: builder.mutation<ApiResponse, { nin: string }>({
      query: (data) => ({
        url: '/users/kyc/verify-nin',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),

    // Upload KYC Document
    uploadKYCDocument: builder.mutation<
      ApiResponse,
      { documentType: string; document: FormData }
    >({
      query: ({ documentType, document }) => ({
        url: '/users/kyc/upload-document',
        method: 'POST',
        body: document,
        params: { documentType },
      }),
      invalidatesTags: ['User'],
    }),

    // Delete Account
    deleteAccount: builder.mutation<ApiResponse, { password: string; reason?: string }>({
      query: (data) => ({
        url: '/users/account',
        method: 'DELETE',
        body: data,
      }),
      invalidatesTags: ['User', 'Auth'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetUserProfileQuery,
  useLazyGetUserProfileQuery,
  useUpdateProfileMutation,
  useUploadProfilePictureMutation,
  useSubmitKYCMutation,
  useGetKYCStatusQuery,
  useVerifyBVNMutation,
  useVerifyNINMutation,
  useUploadKYCDocumentMutation,
  useDeleteAccountMutation,
} = userApi;
