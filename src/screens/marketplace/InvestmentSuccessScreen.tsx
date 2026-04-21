import React, { useEffect } from 'react';
import { View, StyleSheet, BackHandler } from 'react-native';
import { useNavigation, useRoute, RouteProp, CommonActions } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { MarketplaceStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Button } from '@/components';

type InvestmentSuccessNavigationProp = StackNavigationProp<MarketplaceStackParamList, 'InvestmentSuccess'>;
type InvestmentSuccessRouteProp = RouteProp<MarketplaceStackParamList, 'InvestmentSuccess'>;

const InvestmentSuccessScreen: React.FC = () => {
  const navigation = useNavigation<InvestmentSuccessNavigationProp>();
  const route = useRoute<InvestmentSuccessRouteProp>();

  // Hide bottom tabs when this screen is focused
  useEffect(() => {
    const parent = navigation.getParent();
    if (parent) {
      parent.setOptions({
        tabBarStyle: { display: 'none' },
      });
    }

    // Show bottom tabs when leaving this screen
    return () => {
      if (parent) {
        parent.setOptions({
          tabBarStyle: undefined,
        });
      }
    };
  }, [navigation]);

  // Handle hardware back button on Android
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      handleGoHome();
      return true; // Prevent default behavior
    });

    return () => backHandler.remove();
  }, []);

  const handleGoHome = () => {
    // Reset navigation to Home tab
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'Marketplace',
          },
        ],
      })
    );
    
    // Navigate to Home tab
    const rootNavigation = navigation.getParent()?.getParent();
    if (rootNavigation) {
      rootNavigation.navigate('HomeTab' as any, { screen: 'Home' });
    }
  };

  const handleViewInvestment = () => {
    // Navigate to investment details
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [
          {
            name: 'Marketplace',
          },
        ],
      })
    );

    // Navigate to Home tab with investment details
    const rootNavigation = navigation.getParent()?.getParent();
    if (rootNavigation) {
      rootNavigation.navigate('HomeTab' as any, {
        screen: 'InvestmentDetails',
        params: { investmentId: route.params.investmentId },
      });
    }
  };

  return (
    <Screen safeArea>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <Ionicons name="checkmark-circle" size={100} color={colors.success} />
        </View>
        
        <Heading level={2} align="center">
          Investment Successful!
        </Heading>
        
        <Text variant="body" align="center" color={colors.gray[600]}>
          Your investment has been created successfully. You can track its performance in your portfolio.
        </Text>

        <View style={styles.buttons}>
          <Button
            title="View Investment"
            variant="primary"
            fullWidth
            onPress={handleViewInvestment}
          />
          <Button
            title="Back to Home"
            variant="outline"
            fullWidth
            onPress={handleGoHome}
          />
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  iconContainer: {
    marginBottom: spacing.lg,
  },
  buttons: {
    width: '100%',
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});

export default InvestmentSuccessScreen;
