import { useNavigation as useRNNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { RouteProp } from '@react-navigation/native';
import {
  RootStackParamList,
  AuthStackParamList,
  MainTabParamList,
  HomeStackParamList,
  MarketplaceStackParamList,
  WalletStackParamList,
  AccountStackParamList,
} from './types';

/**
 * Navigation Hooks
 * Type-safe navigation hooks for different navigators
 */

// Root Stack Navigation
export type RootStackNavigationProp = StackNavigationProp<RootStackParamList>;
export const useRootNavigation = () => useRNNavigation<RootStackNavigationProp>();

// Auth Stack Navigation
export type AuthStackNavigationProp = StackNavigationProp<AuthStackParamList>;
export const useAuthNavigation = () => useRNNavigation<AuthStackNavigationProp>();

// Main Tab Navigation
export type MainTabNavigationProp = BottomTabNavigationProp<MainTabParamList>;
export const useMainTabNavigation = () => useRNNavigation<MainTabNavigationProp>();

// Home Stack Navigation
export type HomeStackNavigationProp = StackNavigationProp<HomeStackParamList>;
export const useHomeNavigation = () => useRNNavigation<HomeStackNavigationProp>();

// Marketplace Stack Navigation
export type MarketplaceStackNavigationProp = StackNavigationProp<MarketplaceStackParamList>;
export const useMarketplaceNavigation = () => useRNNavigation<MarketplaceStackNavigationProp>();

// Wallet Stack Navigation
export type WalletStackNavigationProp = StackNavigationProp<WalletStackParamList>;
export const useWalletNavigation = () => useRNNavigation<WalletStackNavigationProp>();

// Account Stack Navigation
export type AccountStackNavigationProp = StackNavigationProp<AccountStackParamList>;
export const useAccountNavigation = () => useRNNavigation<AccountStackNavigationProp>();

// Route Hooks
export type AuthStackRouteProp<T extends keyof AuthStackParamList> = RouteProp<
  AuthStackParamList,
  T
>;
export type HomeStackRouteProp<T extends keyof HomeStackParamList> = RouteProp<
  HomeStackParamList,
  T
>;
export type MarketplaceStackRouteProp<T extends keyof MarketplaceStackParamList> = RouteProp<
  MarketplaceStackParamList,
  T
>;
export type WalletStackRouteProp<T extends keyof WalletStackParamList> = RouteProp<
  WalletStackParamList,
  T
>;
export type AccountStackRouteProp<T extends keyof AccountStackParamList> = RouteProp<
  AccountStackParamList,
  T
>;

// Generic route hook with type parameter
export const useTypedRoute = <T extends string>() => useRoute<RouteProp<Record<string, any>, T>>();
