import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { MarketplaceStackParamList } from './types';
import { colors } from '@/theme/colors';

// Import screens
import MarketplaceScreen from '@/screens/marketplace/MarketplaceScreen';
import ProductDetailsScreen from '@/screens/marketplace/ProductDetailsScreen';
import ProductPerformanceScreen from '@/screens/marketplace/ProductPerformanceScreen';
import CreateInvestmentScreen from '@/screens/marketplace/CreateInvestmentScreen';
import InvestmentSuccessScreen from '@/screens/marketplace/InvestmentSuccessScreen';

const Stack = createStackNavigator<MarketplaceStackParamList>();

const MarketplaceNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.primary,
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: colors.white,
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 18,
        },
        cardStyle: { backgroundColor: colors.background },
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen 
        name="Marketplace" 
        component={MarketplaceScreen}
        options={{
          title: 'Investment Products',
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
        name="CreateInvestment" 
        component={CreateInvestmentScreen}
        options={{
          title: 'Invest Now',
        }}
      />
      <Stack.Screen 
        name="InvestmentSuccess" 
        component={InvestmentSuccessScreen}
        options={{
          title: 'Investment Created',
          headerBackTitleVisible: false,
          headerLeft: () => null, // Prevent going back
          gestureEnabled: false,
        }}
      />
    </Stack.Navigator>
  );
};

export default MarketplaceNavigator;
