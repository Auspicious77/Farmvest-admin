import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeStackParamList } from './types';
import { colors } from '@/theme/colors';

// Import screens
import HomeScreen from '@/screens/home/HomeScreen';
import InvestmentDetailsScreen from '@/screens/home/InvestmentDetailsScreen';
import AllInvestmentsScreen from '@/screens/home/AllInvestmentsScreen';
import NotificationsScreen from '@/screens/home/NotificationsScreen';
import MoreServicesScreen from '@/screens/home/MoreServicesScreen';

// ProductDetails and related screens from marketplace
import ProductDetailsScreen from '@/screens/marketplace/ProductDetailsScreen';
import ProductPerformanceScreen from '@/screens/marketplace/ProductPerformanceScreen';
import { CreateInvestmentScreen } from '@/screens';

// Wallet screens
import FundWalletScreen from '@/screens/wallet/FundWalletScreen';
import WithdrawFundsScreen from '@/screens/wallet/WithdrawFundsScreen';
import AllTransactionsScreen from '@/screens/wallet/AllTransactionsScreen';
import TransactionDetailsScreen from '@/screens/wallet/TransactionDetailsScreen';
import PaystackPaymentScreen from '@/screens/wallet/PaystackPaymentScreen';
import VirtualAccountScreen from '@/screens/wallet/VirtualAccountScreen';

const Stack = createStackNavigator<HomeStackParamList>();

const HomeNavigator = () => {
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
        name="Home" 
        component={HomeScreen}
        options={{
          headerShown: false, // Home screen has custom header
        }}
      />
      <Stack.Screen 
        name="ProductDetails" 
        component={ProductDetailsScreen}
        options={{
          title: 'Product Details',
        }}
      />
      <Stack.Screen 
        name="ProductPerformance" 
        component={ProductPerformanceScreen}
        options={{
          title: 'Performance',
        }}
      />
      <Stack.Screen 
        name="InvestmentDetails" 
        component={InvestmentDetailsScreen}
        options={{
          title: 'Investment Details',
        }}
      />
      <Stack.Screen 
        name="AllInvestments" 
        component={AllInvestmentsScreen}
        options={{
          title: 'My Investments',
        }}
      />
      <Stack.Screen 
        name="Notifications" 
        component={NotificationsScreen}
        options={{
          title: 'Notifications',
        }}
      />
        <Stack.Screen 
        name="CreateInvestment" 
        component={CreateInvestmentScreen}
        options={{
          title: 'Invest Now',
        }}
      />
      <Stack.Screen 
        name="FundWallet" 
        component={FundWalletScreen}
        options={{
          title: 'Fund Wallet',
        }}
      />
      <Stack.Screen 
        name="WithdrawFunds" 
        component={WithdrawFundsScreen}
        options={{
          title: 'Withdraw Funds',
        }}
      />
      <Stack.Screen 
        name="AllTransactions" 
        component={AllTransactionsScreen}
        options={{
          title: 'All Transactions',
        }}
      />
      <Stack.Screen 
        name="TransactionDetails" 
        component={TransactionDetailsScreen}
        options={{
          title: 'Transaction Details',
        }}
      />
      <Stack.Screen 
        name="MoreServices" 
        component={MoreServicesScreen}
        options={{
          title: 'More Services',
        }}
      />
      <Stack.Screen 
        name="PaystackPayment" 
        component={PaystackPaymentScreen}
        options={{
          title: 'Complete Payment',
        }}
      />
      <Stack.Screen 
        name="VirtualAccount" 
        component={VirtualAccountScreen}
        options={{
          title: 'Bank Transfer',
        }}
      />
    </Stack.Navigator>
  );
};

export default HomeNavigator;
