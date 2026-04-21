import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { AccountStackParamList } from './types';
import { colors } from '@/theme/colors';

// Import screens
import AccountScreen from '@/screens/account/AccountScreen';
import EditProfileScreen from '@/screens/account/EditProfileScreen';
import VerifyKYCScreen from '@/screens/account/VerifyKYCScreen';
import KYCStatusScreen from '@/screens/account/KYCStatusScreen';
import NotificationSettingsScreen from '@/screens/account/NotificationSettingsScreen';
import SecuritySettingsScreen from '@/screens/account/SecuritySettingsScreen';
import ChangePasswordScreen from '@/screens/account/ChangePasswordScreen';
import SetPinScreen from '@/screens/auth/SetPinScreen';
import ChangePinScreen from '@/screens/account/ChangePinScreen';
import SupportScreen from '@/screens/account/SupportScreen';
import AboutScreen from '@/screens/account/AboutScreen';
// Wallet screens
import WalletScreen from '@/screens/wallet/WalletScreen';
import FundWalletScreen from '@/screens/wallet/FundWalletScreen';
import WithdrawFundsScreen from '@/screens/wallet/WithdrawFundsScreen';
import TransactionHistoryScreen from '@/screens/wallet/TransactionHistoryScreen';
import AllTransactionsScreen from '@/screens/wallet/AllTransactionsScreen';
import TransactionDetailsScreen from '@/screens/wallet/TransactionDetailsScreen';
import ManageBanksScreen from '@/screens/wallet/ManageBanksScreen';
import AddBankAccountScreen from '@/screens/wallet/AddBankAccountScreen';

const Stack = createStackNavigator<AccountStackParamList>();

const AccountNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        cardStyle: { backgroundColor: colors.background },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen 
        name="Account" 
        component={AccountScreen}
        options={{
          title: 'Account',
        }}
      />
      <Stack.Screen 
        name="EditProfile" 
        component={EditProfileScreen}
        options={{
          title: 'Edit Profile',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="VerifyKYC" 
        component={VerifyKYCScreen}
        options={{
          title: 'KYC Verification',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="KYCStatus" 
        component={KYCStatusScreen}
        options={{
          title: 'Verification Status',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="NotificationSettings" 
        component={NotificationSettingsScreen}
        options={{
          title: 'Notifications',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="SecuritySettings" 
        component={SecuritySettingsScreen}
        options={{
          title: 'Security',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="ChangePassword" 
        component={ChangePasswordScreen}
        options={{
          title: 'Change Password',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="SetPin" 
        component={SetPinScreen}
        options={{
          title: 'Set Transaction PIN',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="ChangePin" 
        component={ChangePinScreen}
        options={{
          title: 'Change PIN',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="Support" 
        component={SupportScreen}
        options={{
          title: 'Help & Support',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="About" 
        component={AboutScreen}
        options={{
          title: 'About',
          headerBackTitleVisible: false,
        }}
      />
      {/* Wallet Screens */}
      <Stack.Screen 
        name="Wallet" 
        component={WalletScreen}
        options={{
          title: 'Wallet',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="FundWallet" 
        component={FundWalletScreen}
        options={{
          title: 'Fund Wallet',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="WithdrawFunds" 
        component={WithdrawFundsScreen}
        options={{
          title: 'Withdraw Funds',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="TransactionHistory" 
        component={TransactionHistoryScreen}
        options={{
          title: 'Transaction History',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="AllTransactions" 
        component={AllTransactionsScreen}
        options={{
          title: 'All Transactions',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="TransactionDetails" 
        component={TransactionDetailsScreen}
        options={{
          title: 'Transaction Details',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="ManageBanks" 
        component={ManageBanksScreen}
        options={{
          title: 'Manage Banks',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="AddBankAccount" 
        component={AddBankAccountScreen}
        options={{
          title: 'Add Bank Account',
          headerBackTitleVisible: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default AccountNavigator;
