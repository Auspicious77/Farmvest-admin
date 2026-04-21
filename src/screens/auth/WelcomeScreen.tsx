import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AuthStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { Button, Heading, Text, Screen } from '@/components';

const { width } = Dimensions.get('window');

type WelcomeNavigationProp = StackNavigationProp<AuthStackParamList, 'Welcome'>;

interface WelcomeSlide {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

const slides: WelcomeSlide[] = [
  {
    id: '1',
    title: 'Welcome to Nestly',
    description:
      'Grow your wealth by investing in verified agricultural projects. Start your journey to financial freedom today.',
    icon: 'leaf',
    color: colors.success,
  },
  {
    id: '2',
    title: 'Invest Securely',
    description:
      'Your funds are protected with bank-level security. Invest with confidence in verified farming opportunities.',
    icon: 'shield-checkmark',
    color: colors.info,
  },
  {
    id: '3',
    title: 'Track Your Growth',
    description:
      'Monitor your investments in real-time. Get detailed insights and watch your portfolio grow.',
    icon: 'trending-up',
    color: colors.primary,
  },
  {
    id: '4',
    title: 'Earn Returns',
    description:
      'Enjoy attractive returns on your investments. Withdraw profits anytime to your bank account.',
    icon: 'wallet',
    color: colors.warning,
  },
];

const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<WelcomeNavigationProp>();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      flatListRef.current?.scrollToIndex({ index: currentIndex - 1 });
    }
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const renderSlide = ({ item }: { item: WelcomeSlide }) => (
    <View style={styles.slide}>
      <View style={styles.contentSection}>
        <View style={[styles.iconContainer, { backgroundColor: `${item.color}20` }]}>
          <Ionicons name={item.icon as any} size={80} color={item.color} />
        </View>
        <Heading level={1} align="center" style={styles.title}>
          {item.title}
        </Heading>
        <Text variant="body" align="center" color={colors.gray[600]} style={styles.description}>
          {item.description}
        </Text>
      </View>
    </View>
  );

  return (
    <Screen safeArea>
      <View style={styles.container}>
        {/* Slides */}
        <FlatList
          ref={flatListRef}
          data={slides}
          renderItem={renderSlide}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          bounces={false}
        />

        {/* Footer */}
        <View style={styles.footer}>
          {/* Pagination Dots */}
          <View style={styles.pagination}>
            {slides.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  index === currentIndex && styles.activeDot,
                  {
                    backgroundColor:
                      index === currentIndex ? colors.primary : colors.gray[300],
                  },
                ]}
              />
            ))}
          </View>

          {/* Navigation Buttons */}
          <View style={styles.navigationButtons}>
            {currentIndex > 0 && (
              <TouchableOpacity
                style={styles.navButton}
                onPress={handlePrevious}
              >
                <Ionicons name="arrow-back" size={20} color={colors.primary} />
                <Text variant="label" color={colors.primary} style={styles.navText}>
                  Back
                </Text>
              </TouchableOpacity>
            )}

            <View style={{ flex: 1 }} />

            {currentIndex < slides.length - 1 ? (
              <TouchableOpacity
                style={styles.navButton}
                onPress={handleNext}
              >
                <Text variant="label" color={colors.primary} style={styles.navText}>
                  Next
                </Text>
                <Ionicons name="arrow-forward" size={20} color={colors.primary} />
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonsSection}>
            <Button
              title="Create Account"
              variant="primary"
              fullWidth
              onPress={() => navigation.navigate('Register')}
            />
            <Button
              title="Sign In"
              variant="outline"
              fullWidth
              onPress={() => navigation.navigate('Login')}
            />
            <Text variant="caption" align="center" color={colors.gray[500]} style={styles.termsText}>
              By continuing, you agree to our{' '}
              <Text variant="caption" weight="600" color={colors.primary}>
                Terms of Service
              </Text>{' '}
              and{' '}
              <Text variant="caption" weight="600" color={colors.primary}>
                Privacy Policy
              </Text>
            </Text>
          </View>
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  slide: {
    width: width,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  contentSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  title: {
    marginBottom: spacing.md,
    fontSize: 28,
  },
  description: {
    fontSize: 16,
    paddingHorizontal: spacing.lg,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    width: 24,
    height: 8,
    borderRadius: 4,
  },
  navigationButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  navText: {
    fontSize: 16,
  },
  buttonsSection: {
    gap: spacing.md,
  },
  termsText: {
    marginTop: spacing.sm,
  },
});

export default WelcomeScreen;
