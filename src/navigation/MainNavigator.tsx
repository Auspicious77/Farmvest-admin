import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import { MainTabParamList } from './types';
import { colors } from '@/theme/colors';

// Import stack navigators
import HomeNavigator from './HomeNavigator';
import MarketplaceNavigator from './MarketplaceNavigator';
import { PortfolioNavigator } from './PortfolioNavigator';
import AccountNavigator from './AccountNavigator';

const Tab = createBottomTabNavigator<MainTabParamList>();

// Helper function to determine if tab bar should be shown
const getTabBarVisibility = (route: RouteProp<MainTabParamList>) => {
  const routeName = getFocusedRouteNameFromRoute(route);
  
  // Hide tab bar on these screens
  const screensWithoutTabBar = [
    'ProductDetails',
    'ProductPerformance',
    'CreateInvestment',
    'InvestmentSuccess',
    'InvestmentDetails',
    'AllInvestments',
    'Notifications',
    'TransactionDetails',
    'FundWallet',
    'WithdrawFunds',
    'BankAccounts',
    'AddBankAccount',
    'EditProfile',
    'ChangePassword',
    'TransactionPin',
    'KYCVerification',
    'Settings',
    'Support',
  ];
  
  return !screensWithoutTabBar.includes(routeName || '');
};

const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray[400],
        tabBarStyle: {
          height: Platform.OS === 'ios' ? 88 : 60,
          paddingTop: 8,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: colors.gray[200],
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen 
        name="HomeTab" 
        component={HomeNavigator}
        options={({ route }) => ({
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? 'home' : 'home-outline'} 
              size={size} 
              color={color} 
            />
          ),
          tabBarStyle: {
            display: getTabBarVisibility(route) ? 'flex' : 'none',
            height: Platform.OS === 'ios' ? 88 : 60,
            paddingTop: 8,
            paddingBottom: Platform.OS === 'ios' ? 28 : 8,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: colors.gray[200],
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
          },
        })}
      />
      <Tab.Screen 
        name="MarketplaceTab" 
        component={MarketplaceNavigator}
        options={({ route }) => ({
          tabBarLabel: 'Invest',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? 'trending-up' : 'trending-up-outline'} 
              size={size} 
              color={color} 
            />
          ),
          tabBarStyle: {
            display: getTabBarVisibility(route) ? 'flex' : 'none',
            height: Platform.OS === 'ios' ? 88 : 60,
            paddingTop: 8,
            paddingBottom: Platform.OS === 'ios' ? 28 : 8,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: colors.gray[200],
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
          },
        })}
      />
      <Tab.Screen 
        name="PortfolioTab" 
        component={PortfolioNavigator}
        options={({ route }) => ({
          tabBarLabel: 'Portfolio',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? 'briefcase' : 'briefcase-outline'} 
              size={size} 
              color={color} 
            />
          ),
          tabBarStyle: {
            display: getTabBarVisibility(route) ? 'flex' : 'none',
            height: Platform.OS === 'ios' ? 88 : 60,
            paddingTop: 8,
            paddingBottom: Platform.OS === 'ios' ? 28 : 8,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: colors.gray[200],
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
          },
        })}
      />
      <Tab.Screen 
        name="AccountTab" 
        component={AccountNavigator}
        options={({ route }) => ({
          tabBarLabel: 'Account',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons 
              name={focused ? 'person' : 'person-outline'} 
              size={size} 
              color={color} 
            />
          ),
          tabBarStyle: {
            display: getTabBarVisibility(route) ? 'flex' : 'none',
            height: Platform.OS === 'ios' ? 88 : 60,
            paddingTop: 8,
            paddingBottom: Platform.OS === 'ios' ? 28 : 8,
            backgroundColor: '#FFFFFF',
            borderTopWidth: 1,
            borderTopColor: colors.gray[200],
            elevation: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
          },
        })}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;
