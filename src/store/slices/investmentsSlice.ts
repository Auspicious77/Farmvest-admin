import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { InvestmentsState, Investment, InvestmentSummary } from '@/types/investment.types';

const initialState: InvestmentsState = {
  investments: [],
  activeInvestments: [],
  completedInvestments: [],
  currentInvestment: null,
  summary: null,
  categoryBreakdown: null,
  upcomingMaturities: [],
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

const investmentsSlice = createSlice({
  name: 'investments',
  initialState,
  reducers: {
    setInvestments: (state, action: PayloadAction<Investment[]>) => {
      state.investments = action.payload;
    },
    setActiveInvestments: (state, action: PayloadAction<Investment[]>) => {
      state.activeInvestments = action.payload;
    },
    setCompletedInvestments: (state, action: PayloadAction<Investment[]>) => {
      state.completedInvestments = action.payload;
    },
    setCurrentInvestment: (state, action: PayloadAction<Investment | null>) => {
      state.currentInvestment = action.payload;
    },
    setSummary: (state, action: PayloadAction<InvestmentSummary>) => {
      state.summary = action.payload;
    },
    addInvestment: (state, action: PayloadAction<Investment>) => {
      state.investments.unshift(action.payload);
      if (action.payload.status === 'active') {
        state.activeInvestments.unshift(action.payload);
      }
    },
    updateInvestment: (state, action: PayloadAction<Investment>) => {
      const index = state.investments.findIndex(i => i._id === action.payload._id);
      if (index !== -1) {
        state.investments[index] = action.payload;
      }
      if (state.currentInvestment?._id === action.payload._id) {
        state.currentInvestment = action.payload;
      }
      // Update active/completed lists
      const activeIndex = state.activeInvestments.findIndex(i => i._id === action.payload._id);
      const completedIndex = state.completedInvestments.findIndex(i => i._id === action.payload._id);
      
      if (action.payload.status === 'active') {
        if (activeIndex !== -1) {
          state.activeInvestments[activeIndex] = action.payload;
        } else {
          state.activeInvestments.unshift(action.payload);
        }
        if (completedIndex !== -1) {
          state.completedInvestments.splice(completedIndex, 1);
        }
      } else if (action.payload.status === 'completed') {
        if (completedIndex !== -1) {
          state.completedInvestments[completedIndex] = action.payload;
        } else {
          state.completedInvestments.unshift(action.payload);
        }
        if (activeIndex !== -1) {
          state.activeInvestments.splice(activeIndex, 1);
        }
      }
    },
    setPagination: (state, action: PayloadAction<InvestmentsState['pagination']>) => {
      state.pagination = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearInvestments: (state) => {
      state.investments = [];
      state.activeInvestments = [];
      state.completedInvestments = [];
      state.currentInvestment = null;
      state.summary = null;
      state.error = null;
    },
  },
});

export const {
  setInvestments,
  setActiveInvestments,
  setCompletedInvestments,
  setCurrentInvestment,
  setSummary,
  addInvestment,
  updateInvestment,
  setPagination,
  setLoading,
  setError,
  clearInvestments,
} = investmentsSlice.actions;

export default investmentsSlice.reducer;
