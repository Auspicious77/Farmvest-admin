import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, StatusBar } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, FadeInLeft } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import {
  Screen,
  Heading,
  Text,
  InvestmentCard,
  EmptyState,
  Loading,
} from '@/components';
import { useGetInvestmentSummaryQuery, useGetActiveInvestmentsQuery } from '@/store/api/investmentsApi';

type PortfolioNavigationProp = StackNavigationProp<any>;

const PortfolioScreen: React.FC = () => {
  const navigation = useNavigation<PortfolioNavigationProp>();

  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = useGetInvestmentSummaryQuery();
  const { data: activeInvestments, isLoading: investmentsLoading, refetch: refetchInvestments } = useGetActiveInvestmentsQuery();

  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchSummary(), refetchInvestments()]);
    setRefreshing(false);
  }, [refetchSummary, refetchInvestments]);

  if (summaryLoading) {
    return (
      <Screen loading>
        <Loading fullScreen />
      </Screen>
    );
  }

  return (
    <View style={styles.screenContainer}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} translucent />
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.secondary} />
        }
      >
    

        {/* Portfolio Overview Stats */}
        
        <View style={styles.statsSection}>
                              <Heading level={3}>Portfolio Overview</Heading>
          <View style={styles.statsGrid}>
            <Animated.View entering={FadeInDown.delay(100).duration(600)} style={styles.statItem}>
              <View style={[styles.statCard, { backgroundColor: '#F0F9FF' }]}>
                <View style={[styles.statIconContainer, { backgroundColor: '#DBEAFE' }]}>
                  <Ionicons name="wallet" size={24} color="#3B82F6" />
                </View>
                <Text variant="caption" style={styles.statCardLabel}>Total Invested</Text>
                <Text variant="body" style={styles.statCardValue}>
                  ₦{summary?.totalInvested?.toLocaleString() || '0'}
                </Text>
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.statItem}>
              <View style={[styles.statCard, { backgroundColor: '#F0FDF4' }]}>
                <View style={[styles.statIconContainer, { backgroundColor: '#DCFCE7' }]}>
                  <Ionicons name="trending-up" size={24} color="#22C55E" />
                </View>
                <View style={styles.statCardContent}>
                  <Text variant="caption" style={styles.statCardLabel}>Current Value</Text>
                  <View style={styles.valueWithBadge}>
                    <Text variant="body" style={styles.statCardValue}>
                      ₦{summary?.totalCurrentValue?.toLocaleString() || '0'}
                    </Text>
                    {summary?.totalROIPercentage && (
                      <View style={[styles.trendBadge, { backgroundColor: summary.totalROIPercentage > 0 ? '#DCFCE7' : '#FEE2E2' }]}>
                        <Ionicons 
                          name={summary.totalROIPercentage > 0 ? "arrow-up" : "arrow-down"} 
                          size={10} 
                          color={summary.totalROIPercentage > 0 ? '#22C55E' : '#EF4444'} 
                        />
                        <Text variant="caption" style={[styles.trendText, { color: summary.totalROIPercentage > 0 ? '#22C55E' : '#EF4444' }]}>
                          {Math.abs(summary.totalROIPercentage).toFixed(1)}%
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </Animated.View>
          </View>

          <View style={styles.statsGrid}>
            <Animated.View entering={FadeInDown.delay(300).duration(600)} style={styles.statItem}>
              <View style={[styles.statCard, { backgroundColor: '#FDF4FF' }]}>
                <View style={[styles.statIconContainer, { backgroundColor: '#F3E8FF' }]}>
                  <Ionicons name="briefcase" size={24} color="#A855F7" />
                </View>
                <Text variant="caption" style={styles.statCardLabel}>Active Investments</Text>
                <Text variant="body" style={styles.statCardValue}>
                  {summary?.activeInvestments?.toString() || '0'}
                </Text>
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(400).duration(600)} style={styles.statItem}>
              <View style={[styles.statCard, { backgroundColor: '#FFFBEB' }]}>
                <View style={[styles.statIconContainer, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="cash" size={24} color="#F59E0B" />
                </View>
                <Text variant="caption" style={styles.statCardLabel}>Total ROI</Text>
                <Text variant="body" style={styles.statCardValue}>
                  ₦{summary?.totalROIEarned?.toLocaleString() || '0'}
                </Text>
              </View>
            </Animated.View>
          </View>
        </View>

        {/* Active Investments */}
        <View style={styles.section}>
          <Animated.View 
            entering={FadeInLeft.delay(500).duration(600)}
            style={styles.sectionHeader}
          >
            <Heading level={4}>Active Investments</Heading>
            {activeInvestments && activeInvestments.length > 5 && (
              <TouchableOpacity onPress={() => navigation.navigate('AllInvestments')}>
                <Text variant="label" style={{ color: colors.primary, fontWeight: '600' }}>
                  See All →
                </Text>
              </TouchableOpacity>
            )}
          </Animated.View>

          {investmentsLoading ? (
            <Loading />
          ) : activeInvestments && activeInvestments.length > 0 ? (
            <View style={styles.investmentsList}>
              {activeInvestments?.slice(0, 5).map((investment, index) => (
                <Animated.View 
                  key={investment._id} 
                  entering={FadeInDown.delay(600 + index * 100).duration(600)}
                >
                  <InvestmentCard
                    investment={investment}
                    onPress={() => navigation.navigate('InvestmentDetails', { investmentId: investment._id })}
                  />
                </Animated.View>
              ))}
            </View>
          ) : (
            <Animated.View entering={FadeInDown.delay(600).duration(600)}>
              <EmptyState
                icon="briefcase-outline"
                title="No Active Investments"
                description="Start investing in agriculture to build your portfolio"
                actionText="Explore Products"
                onAction={() => navigation.navigate('MarketplaceTab' as any)}
              />
            </Animated.View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  container: {
    flex: 1,
  },
  headerGradient: {
    paddingHorizontal: spacing.lg,
    paddingTop: StatusBar.currentHeight || 0 + 60,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.white,
    fontWeight: 'bold',
  },
  statsSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statItem: {
    flex: 1,
  },
  statCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.md,
    minHeight: 120,
  },
  statCardContent: {
    flex: 1,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statCardLabel: {
    color: colors.gray[600],
    fontSize: typography.fontSize.xs,
    marginBottom: spacing.xs,
  },
  statCardValue: {
    color: colors.gray[900],
    fontSize: typography.fontSize.lg,
    fontWeight: 'bold',
  },
  valueWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 2,
  },
  trendText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  investmentsList: {
    gap: spacing.sm,
  },
});

export default PortfolioScreen;
