import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { NavigationContainer } from '@react-navigation/native';
import { RootStackParamList } from './types';
import { useAppSelector } from '@/store';
import storageService from '@/services/storage.service';
import { linking } from './linking';

// Import navigators
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';

// Import screens
import SplashScreen from '@/screens/SplashScreen';
import OnboardingScreen from '@/screens/OnboardingScreen';

const Stack = createStackNavigator<RootStackParamList>();

const AppNavigator = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);

  useEffect(() => {
    checkInitialState();
  }, []);

  const checkInitialState = async () => {
    try {
      // Check if user has completed onboarding
      const onboardingCompleted = await storageService.isOnboardingCompleted();
      setShowOnboarding(!onboardingCompleted);
      
      // Add small delay for splash screen
      setTimeout(() => {
        setIsLoading(false);
      }, 1500);
    } catch (error) {
      console.error('Error checking initial state:', error);
      setIsLoading(false);
    }
  };

  console.log('🔄 AppNavigator render - isAuthenticated:', isAuthenticated, 'isLoading:', isLoading, 'showOnboarding:', showOnboarding);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }} key={isAuthenticated ? 'authenticated' : 'unauthenticated'}>
      {isLoading ? (
        <Stack.Screen name="Splash" component={SplashScreen} />
      ) : showOnboarding ? (
        <>
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Auth" component={AuthNavigator} />
        </>
      ) : !isAuthenticated ? (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      ) : (
        <Stack.Screen name="Main" component={MainNavigator} />
      )}
    </Stack.Navigator>
  );
};

const RootNavigator = () => {
  return (
    <NavigationContainer linking={linking}>
      <AppNavigator />
    </NavigationContainer>
  );
};

export default RootNavigator;
