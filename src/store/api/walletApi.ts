import { api } from '../services/api';
import {
  Wallet,
  Transaction,
  BankAccount,
  VirtualAccount,
} from '@/types/wallet.types';
import { ApiResponse, PaginatedResponse } from '@/types/common.types';

/**
 * Wallet API
 * RTK Query endpoints for wallet operations
 */

export const walletApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get Wallet
    getWallet: builder.query<Wallet, void>({
      query: () => '/wallet',
      transformResponse: (response: ApiResponse<{ wallet: Wallet }>) => response.data!.wallet,
      providesTags: ['Wallet'],
    }),

    // Get Transactions
    getTransactions: builder.query<
      PaginatedResponse<Transaction>,
      { page?: number; limit?: number; type?: string; status?: string }
    >({
      query: (params) => ({
        url: '/wallet/transactions',
        params,
      }),
      transformResponse: (response: ApiResponse<{ transactions: Transaction[]; pagination: any }>) => ({
        data: response.data!.transactions,
        pagination: response.data!.pagination,
      }),
      providesTags: ['Transactions'],
    }),

    // Get Transaction by ID
    getTransaction: builder.query<Transaction, string>({
      query: (id) => `/wallet/transactions/${id}`,
      transformResponse: (response: ApiResponse<{ transaction: Transaction }>) =>
        response.data!.transaction,
      providesTags: (result, error, id) => [{ type: 'Transactions', id }],
    }),

    // Fund Wallet (Paystack)
    initializeFunding: builder.mutation<
      { reference: string; authorizationUrl: string },
      { amount: number; channel?: string }
    >({
      query: (data) => ({
        url: data.channel === 'paystack' ? '/wallet/fund/paystack' : '/wallet/fund/bank-transfer',
        method: data.channel === 'paystack' ? 'POST' : 'GET',
        body: data.channel === 'paystack' ? { amount: data.amount } : undefined,
      }),
      transformResponse: (
        response: ApiResponse<{ reference: string; authorizationUrl: string }>
      ) => response.data!,
    }),

    // Verify Payment
    verifyPayment: builder.mutation<Transaction, { reference: string }>({
      query: (data) => ({
        url: '/wallet/verify-payment',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<{ transaction: Transaction }>) =>
        response.data!.transaction,
      invalidatesTags: ['Wallet', 'Transactions'],
    }),

    // Withdraw Funds
    withdrawFunds: builder.mutation<
      Transaction,
      { amount: number; bankAccountId: string; pin: string }
    >({
      query: (data) => ({
        url: '/wallet/withdraw',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<{ transaction: Transaction }>) =>
        response.data!.transaction,
      invalidatesTags: ['Wallet', 'Transactions'],
    }),

    // Get Bank Accounts
    getBankAccounts: builder.query<BankAccount[], void>({
      query: () => '/wallet/banks',
      transformResponse: (response: ApiResponse<{ banks: BankAccount[] }>) =>
        response.data!.banks,
      providesTags: ['Wallet'],
    }),

    // Add Bank Account
    addBankAccount: builder.mutation<
      BankAccount,
      { bankCode: string; accountNumber: string }
    >({
      query: (data) => ({
        url: '/wallet/banks',
        method: 'POST',
        body: data,
      }),
      transformResponse: (response: ApiResponse<{ bank: BankAccount }>) => response.data!.bank,
      invalidatesTags: ['Wallet'],
    }),

    // Set Primary Bank Account
    setPrimaryBank: builder.mutation<ApiResponse, string>({
      query: (bankId) => ({
        url: `/wallet/banks/${bankId}/primary`,
        method: 'PUT',
      }),
      invalidatesTags: ['Wallet'],
    }),

    // Delete Bank Account
    deleteBankAccount: builder.mutation<ApiResponse, string>({
      query: (bankId) => ({
        url: `/wallet/banks/${bankId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Wallet'],
    }),

    // Get Virtual Account
    getVirtualAccount: builder.query<VirtualAccount, void>({
      query: () => '/wallet/virtual-account',
      transformResponse: (response: ApiResponse<{ virtualAccount: VirtualAccount }>) =>
        response.data!.virtualAccount,
      providesTags: ['Wallet'],
    }),

    // Get Banks List (for bank selection)
    getBanksList: builder.query<Array<{ name: string; code: string }>, void>({
      query: () => '/wallet/banks-list',
      transformResponse: (
        response: ApiResponse<{ banks: Array<{ name: string; code: string }> }>
      ) => response.data!.banks,
    }),

    // Verify Bank Account
    verifyBankAccount: builder.mutation<
      { accountName: string; accountNumber: string },
      { bankCode: string; accountNumber: string }
    >({
      query: (data) => ({
        url: `/wallet/resolve-account?accountNumber=${data.accountNumber}&bankCode=${data.bankCode}`,
        method: 'GET',
      }),
      transformResponse: (response: ApiResponse<{ accountName: string; accountNumber: string }>) => response.data!,
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetWalletQuery,
  useLazyGetWalletQuery,
  useGetTransactionsQuery,
  useLazyGetTransactionsQuery,
  useGetTransactionQuery,
  useInitializeFundingMutation,
  useVerifyPaymentMutation,
  useWithdrawFundsMutation,
  useGetBankAccountsQuery,
  useAddBankAccountMutation,
  useSetPrimaryBankMutation,
  useDeleteBankAccountMutation,
  useGetVirtualAccountQuery,
  useGetBanksListQuery,
  useVerifyBankAccountMutation,
} = walletApi;
