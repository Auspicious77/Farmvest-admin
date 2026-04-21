import { api } from '../services/api';
import {
  Investment,
  InvestmentSummary,
  InvestmentsByCategory,
  UpcomingMaturity,
  CreateInvestmentData,
} from '@/types/investment.types';
import { ApiResponse, PaginatedResponse } from '@/types/common.types';

/**
 * Investments API
 * RTK Query endpoints for investment operations
 */

export const investmentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get All Investments
    getInvestments: builder.query<
      PaginatedResponse<Investment>,
      {
        page?: number;
        limit?: number;
        status?: 'active' | 'completed' | 'cancelled';
        productId?: string;
      }
    >({
      query: (params) => ({
        url: '/investments',
        params,
      }),
      providesTags: ['Investments'],
    }),

    // Get Investment by ID
    getInvestment: builder.query<Investment, string>({
      query: (id) => `/investments/${id}`,
      transformResponse: (response: ApiResponse<{ investment: Investment }>) =>
        response.data!.investment,
      providesTags: (result, error, id) => [{ type: 'Investments', id }],
    }),

    // Get Active Investments
    getActiveInvestments: builder.query<Investment[], void>({
      query: () => '/investments?status=active&limit=100',
      transformResponse: (response: any) => {
        // Handle both paginated and direct array responses
        if (response.data?.investments) {
          return response.data.investments;
        }
        return response.data || [];
      },
      providesTags: ['Investments'],
    }),

    // Get Completed Investments
    getCompletedInvestments: builder.query<Investment[], void>({
      query: () => '/investments?status=completed',
      transformResponse: (response: ApiResponse<{ investments: Investment[] }>) =>
        response.data!.investments,
      providesTags: ['Investments'],
    }),

    // Get Investment Summary
    getInvestmentSummary: builder.query<InvestmentSummary, void>({
      query: () => '/investments/summary',
      transformResponse: (response: ApiResponse<{ summary: InvestmentSummary }>) =>
        response.data!.summary,
      providesTags: ['Investments'],
    }),

    // Get Investments by Category
    getInvestmentsByCategory: builder.query<InvestmentsByCategory, void>({
      query: () => '/investments/category-breakdown',
      transformResponse: (response: ApiResponse<{ breakdown: InvestmentsByCategory }>) =>
        response.data!.breakdown,
      providesTags: ['Investments'],
    }),

    // Get Upcoming Maturities
    getUpcomingMaturities: builder.query<UpcomingMaturity[], void>({
      query: () => '/investments/upcoming-maturities',
      transformResponse: (response: ApiResponse<{ maturities: UpcomingMaturity[] }>) =>
        response.data!.maturities,
      providesTags: ['Investments'],
    }),

    // Create Investment
    createInvestment: builder.mutation<Investment, CreateInvestmentData>({
      query: (data) => ({
        url: '/investments',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<{ investment: Investment }>) =>
        response.data!.investment,
      invalidatesTags: ['Investments', 'Wallet', 'Products'],
    }),

    // Get Investment Performance
    getInvestmentPerformance: builder.query<
      Array<{ date: string; dateLabel: string; value: number; price: number; percentageChange: number }>,
      { investmentId: string; days?: number }
    >({
      query: ({ investmentId, days = 30 }) => ({
        url: `/investments/${investmentId}/performance`,
        params: { days },
      }),
      transformResponse: (
        response: ApiResponse<{
          performance: Array<{ date: string; dateLabel: string; value: number; price: number; percentageChange: number }>;
        }>
      ) => response.data!.performance,
    }),

    // Get Investment ROI History
    getInvestmentROIHistory: builder.query<
      Array<{ date: string; roi: number }>,
      { investmentId: string; days?: number }
    >({
      query: ({ investmentId, days = 30 }) =>
        `/investments/${investmentId}/roi-history?days=${days}`,
      transformResponse: (
        response: ApiResponse<{ history: Array<{ date: string; roi: number }> }>
      ) => response.data!.history,
    }),

    // Cancel Investment (if applicable)
    cancelInvestment: builder.mutation<ApiResponse, string>({
      query: (investmentId) => ({
        url: `/investments/${investmentId}/cancel`,
        method: 'POST',
      }),
      invalidatesTags: ['Investments', 'Wallet'],
    }),

    // Withdraw Investment (after maturity)
    withdrawInvestment: builder.mutation<
      { investment: Investment; payout: any; walletBalance: number },
      { investmentId: string; pin: string }
    >({
      query: ({ investmentId, pin }) => ({
        url: `/investments/${investmentId}/withdraw`,
        method: 'POST',
        body: { pin },
      }),
      transformResponse: (response: ApiResponse<{ investment: Investment; payout: any; walletBalance: number }>) =>
        response.data!,
      invalidatesTags: ['Investments', 'Wallet', 'Transactions'],
    }),

    // Get Investment Statistics
    getInvestmentStats: builder.query<
      {
        totalInvested: number;
        totalROI: number;
        averageROI: number;
        bestPerforming: Investment;
        worstPerforming: Investment;
      },
      void
    >({
      query: () => '/investments/statistics',
      transformResponse: (
        response: ApiResponse<{
          stats: {
            totalInvested: number;
            totalROI: number;
            averageROI: number;
            bestPerforming: Investment;
            worstPerforming: Investment;
          };
        }>
      ) => response.data!.stats,
      providesTags: ['Investments'],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetInvestmentsQuery,
  useLazyGetInvestmentsQuery,
  useGetInvestmentQuery,
  useLazyGetInvestmentQuery,
  useGetActiveInvestmentsQuery,
  useGetCompletedInvestmentsQuery,
  useGetInvestmentSummaryQuery,
  useGetInvestmentsByCategoryQuery,
  useGetUpcomingMaturitiesQuery,
  useCreateInvestmentMutation,
  useGetInvestmentPerformanceQuery,
  useLazyGetInvestmentPerformanceQuery,
  useGetInvestmentROIHistoryQuery,
  useLazyGetInvestmentROIHistoryQuery,
  useCancelInvestmentMutation,
  useWithdrawInvestmentMutation,
  useGetInvestmentStatsQuery,
} = investmentsApi;
