import { LinkingOptions } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import { RootStackParamList } from './types';

/**
 * Deep Linking Configuration
 * Handles URL schemes and universal links
 */

const prefix = Linking.createURL('/');

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [prefix, 'nestly://', 'https://nestly.com', 'https://*.nestly.com'],
  config: {
    screens: {
      Splash: 'splash',
      Onboarding: 'onboarding',
      Auth: {
        screens: {
          Welcome: 'welcome',
          Login: 'login',
          Register: 'register',
          VerifyEmail: 'verify-email/:email',
          ForgotPassword: 'forgot-password',
          ResetPassword: 'reset-password/:token',
        },
      },
      Main: {
        screens: {
          HomeTab: {
            screens: {
              Home: 'home',
              ProductDetails: 'products/:productId',
              InvestmentDetails: 'investments/:investmentId',
              AllInvestments: 'investments',
              Notifications: 'notifications',
            },
          },
          MarketplaceTab: {
            screens: {
              Marketplace: 'marketplace',
              ProductDetails: 'products/:productId',
              CreateInvestment: 'invest/:productId',
              InvestmentSuccess: 'investment-success/:investmentId',
            },
          },
          WalletTab: {
            screens: {
              Wallet: 'wallet',
              FundWallet: 'wallet/fund',
              WithdrawFunds: 'wallet/withdraw',
              TransactionDetails: 'wallet/transactions/:transactionId',
              TransactionHistory: 'wallet/transactions',
              ManageBanks: 'wallet/banks',
              AddBankAccount: 'wallet/banks/add',
            },
          },
          AccountTab: {
            screens: {
              Account: 'account',
              EditProfile: 'account/profile/edit',
              VerifyKYC: 'account/kyc/verify',
              KYCStatus: 'account/kyc/status',
              NotificationSettings: 'account/notifications',
              SecuritySettings: 'account/security',
              ChangePassword: 'account/security/password',
              ChangePin: 'account/security/pin',
              Support: 'account/support',
              About: 'account/about',
            },
          },
        },
      },
    },
  },
};

/**
 * Handle incoming deep links
 */
export const handleDeepLink = (url: string) => {
  const { path, queryParams } = Linking.parse(url);
  console.log('Deep link:', path, queryParams);
  
  // Handle specific deep link scenarios
  // e.g., email verification, password reset, payment verification
  return { path, queryParams };
};
