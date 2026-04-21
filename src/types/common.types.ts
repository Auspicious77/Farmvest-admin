// Common API response structures
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data?: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  success: false;
  message: string;
  error?: string;
  errors?: Record<string, string[]>; // Validation errors
}

// Loading states
export type LoadingState = 'idle' | 'pending' | 'succeeded' | 'failed';

// Filter and sort options
export interface SortOption {
  field: string;
  order: 'asc' | 'desc';
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface DateRange {
  startDate: string;
  endDate: string;
}

// Navigation types
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token: string };
  VerifyEmail: { email: string };
};

export type MainTabParamList = {
  Home: undefined;
  Marketplace: undefined;
  Wallet: undefined;
  Account: undefined;
};

export type HomeStackParamList = {
  HomeScreen: undefined;
  ProductDetails: { productId: string };
  InvestmentDetails: { investmentId: string };
  AllInvestments: undefined;
};

export type MarketplaceStackParamList = {
  MarketplaceScreen: undefined;
  ProductDetails: { productId: string };
  CreateInvestment: { productId: string };
};

export type WalletStackParamList = {
  WalletScreen: undefined;
  Wallet: undefined;
  FundWallet: undefined;
  WithdrawFunds: undefined;
  TransactionDetails: { transactionId: string };
  TransactionHistory: undefined;
  ManageBanks: undefined;
  AddBankAccount: undefined;
  PaystackPayment: { authorizationUrl: string; reference: string };
  VirtualAccount: undefined;
};

export type AccountStackParamList = {
  AccountScreen: undefined;
  EditProfile: undefined;
  VerifyKYC: undefined;
  NotificationSettings: undefined;
  SecuritySettings: undefined;
  ChangePassword: undefined;
  ChangePin: undefined;
  Support: undefined;
};

// Chart data types
export interface ChartDataPoint {
  x: string | number;
  y: number;
  label?: string;
}

export interface ChartConfig {
  backgroundColor?: string;
  backgroundGradientFrom?: string;
  backgroundGradientTo?: string;
  color: (opacity?: number) => string;
  strokeWidth?: number;
  barPercentage?: number;
  useShadowColorFromDataset?: boolean;
}
