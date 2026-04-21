import React from 'react';
import { TouchableOpacity } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { WalletStackParamList } from './types';
import { colors } from '@/theme/colors';

// Import screens
import WalletScreen from '@/screens/wallet/WalletScreen';
import FundWalletScreen from '@/screens/wallet/FundWalletScreen';
import WithdrawFundsScreen from '@/screens/wallet/WithdrawFundsScreen';
import TransactionDetailsScreen from '@/screens/wallet/TransactionDetailsScreen';
import TransactionHistoryScreen from '@/screens/wallet/TransactionHistoryScreen';
import ManageBanksScreen from '@/screens/wallet/ManageBanksScreen';
import AddBankAccountScreen from '@/screens/wallet/AddBankAccountScreen';
import PaystackPaymentScreen from '@/screens/wallet/PaystackPaymentScreen';
import VirtualAccountScreen from '@/screens/wallet/VirtualAccountScreen';

const Stack = createStackNavigator<WalletStackParamList>();

const WalletNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#3a5704', // Lighter shade for better visibility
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
        name="Wallet" 
        component={WalletScreen}
        options={({ navigation }) => ({
          title: 'My Wallet',
          headerRight: () => (
            <TouchableOpacity 
              onPress={() => navigation.navigate('ManageBanks')}
              style={{ marginRight: 16 }}
            >
              <Ionicons name="settings-outline" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          ),
        })}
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
        name="TransactionDetails" 
        component={TransactionDetailsScreen}
        options={{
          title: 'Transaction Details',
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
        name="ManageBanks" 
        component={ManageBanksScreen}
        options={{
          title: 'Bank Accounts',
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
      <Stack.Screen 
        name="PaystackPayment" 
        component={PaystackPaymentScreen}
        options={{
          title: 'Complete Payment',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen 
        name="VirtualAccount" 
        component={VirtualAccountScreen}
        options={{
          title: 'Bank Transfer',
          headerBackTitleVisible: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default WalletNavigator;
