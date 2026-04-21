import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { PortfolioStackParamList } from './types';
import { colors } from '@/theme/colors';

// Screens
import PortfolioScreen from '../screens/portfolio/PortfolioScreen';
import AllInvestmentsScreen from '../screens/home/AllInvestmentsScreen';
import InvestmentDetailsScreen from '../screens/home/InvestmentDetailsScreen';

const Stack = createStackNavigator<PortfolioStackParamList>();

export const PortfolioNavigator = () => {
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
        name="Portfolio"
        component={PortfolioScreen}
      />
      <Stack.Screen
        name="AllInvestments"
        component={AllInvestmentsScreen}
        options={{
          headerShown: true,
          title: 'All Investments',
          headerBackTitleVisible: false,
        }}
      />
      <Stack.Screen
        name="InvestmentDetails"
        component={InvestmentDetailsScreen}
        options={{
          headerShown: true,
          title: 'Investment Details',
          headerBackTitleVisible: false,
        }}
      />
    </Stack.Navigator>
  );
};
