import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { WalletState, Wallet, Transaction } from '@/types/wallet.types';

const initialState: WalletState = {
  wallet: null,
  transactions: [],
  banks: [],
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    setWallet: (state, action: PayloadAction<Wallet>) => {
      state.wallet = action.payload;
    },
    updateBalance: (state, action: PayloadAction<number>) => {
      if (state.wallet) {
        state.wallet.balance = action.payload;
      }
    },
    setTransactions: (state, action: PayloadAction<Transaction[]>) => {
      state.transactions = action.payload;
    },
    addTransaction: (state, action: PayloadAction<Transaction>) => {
      state.transactions.unshift(action.payload);
    },
    updateTransaction: (state, action: PayloadAction<Transaction>) => {
      const index = state.transactions.findIndex(t => t._id === action.payload._id);
      if (index !== -1) {
        state.transactions[index] = action.payload;
      }
    },
    setPagination: (state, action: PayloadAction<WalletState['pagination']>) => {
      state.pagination = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearWallet: (state) => {
      state.wallet = null;
      state.transactions = [];
      state.error = null;
    },
  },
});

export const {
  setWallet,
  updateBalance,
  setTransactions,
  addTransaction,
  updateTransaction,
  setPagination,
  setLoading,
  setError,
  clearWallet,
} = walletSlice.actions;

export default walletSlice.reducer;
