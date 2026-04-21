import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { Heading } from '@/components';
import storageService from '@/services/storage.service';

type SplashNavigationProp = StackNavigationProp<RootStackParamList, 'Splash'>;

const SplashScreen: React.FC = () => {
  const navigation = useNavigation<SplashNavigationProp>();

  useEffect(() => {
    checkAuthAndNavigate();
  }, []);

  const checkAuthAndNavigate = async () => {
    try {
      // Wait for splash animation (2 seconds)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Check if user has seen onboarding
      const hasSeenOnboarding = await storageService.isOnboardingCompleted();
      
      // Check if user is authenticated
      const token = await storageService.getAccessToken();

      if (!hasSeenOnboarding) {
        navigation.replace('Onboarding');
      } else if (token) {
        navigation.replace('Main', { screen: 'HomeTab', params: { screen: 'Home' } });
      } else {
        navigation.replace('Auth', { screen: 'Welcome' });
      }
    } catch (error) {
      console.error('Splash error:', error);
      navigation.replace('Auth', { screen: 'Welcome' });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoContainer}>
          <Heading level={1} align="center" color="#FFFFFF" style={{ fontSize: 48 }}>
            N
          </Heading>
        </View>
        <Heading level={1} align="center" color="#FFFFFF">
          Nestly
        </Heading>
        <Heading level={4} align="center" color={colors.gray[300]} style={styles.tagline}>
          Grow Your Wealth with Agriculture
        </Heading>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logo: {
    width: 80,
    height: 80,
  },
  tagline: {
    marginTop: 8,
  },
});

export default SplashScreen;
