import { NavigatorScreenParams } from '@react-navigation/native';

/**
 * Navigation Types
 * Define all navigation params for type-safe navigation
 */

// Root Stack (App-level navigation)
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

// Auth Stack
export type AuthStackParamList = {
  Welcome: undefined;
  Login: undefined;
  Register: undefined;
  VerifyEmail: { email: string };
  SetPin: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token: string };
};

// Main Bottom Tabs
export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  MarketplaceTab: NavigatorScreenParams<MarketplaceStackParamList>;
  PortfolioTab: NavigatorScreenParams<PortfolioStackParamList>;
  AccountTab: NavigatorScreenParams<AccountStackParamList>;
};

// Home Stack
export type HomeStackParamList = {
  Home: undefined;
  ProductDetails: { productId: string };
  ProductPerformance: { productId: string };
  InvestmentDetails: { investmentId: string };
  AllInvestments: undefined;
  Notifications: undefined;
  CreateInvestment: { productId: string; productName?: string };
  FundWallet: undefined;
  WithdrawFunds: undefined;
  AllTransactions: undefined;
  TransactionDetails: { transactionId: string };
  MoreServices: undefined;
  PaystackPayment: { authorizationUrl: string; reference: string };
  VirtualAccount: undefined;
};

// Marketplace Stack
export type MarketplaceStackParamList = {
  Marketplace: undefined;
  ProductDetails: { productId: string };
  ProductPerformance: { productId: string };
  CreateInvestment: { productId: string; productName?: string };
  InvestmentSuccess: { investmentId: string };
};

// Portfolio Stack
export type PortfolioStackParamList = {
  Portfolio: undefined;
  AllInvestments: undefined;
  InvestmentDetails: { investmentId: string };
};

// Wallet Stack
export type WalletStackParamList = {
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

// Account Stack
export type AccountStackParamList = {
  Account: undefined;
  EditProfile: undefined;
  VerifyKYC: undefined;
  KYCStatus: undefined;
  NotificationSettings: undefined;
  SecuritySettings: undefined;
  ChangePassword: undefined;
  SetPin: undefined;
  ChangePin: undefined;
  Support: undefined;
  About: undefined;
  // Wallet screens accessible from Account
  Wallet: undefined;
  FundWallet: undefined;
  WithdrawFunds: undefined;
  TransactionHistory: undefined;
  AllTransactions: undefined;
  TransactionDetails: { transactionId: string };
  ManageBanks: undefined;
  AddBankAccount: undefined;
};

// Type helpers for screens
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
