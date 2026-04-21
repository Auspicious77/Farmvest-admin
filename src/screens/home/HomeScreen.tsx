import React, { useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Dimensions, StatusBar, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  FadeInDown, 
  FadeInUp, 
  FadeInLeft,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { HomeStackParamList } from '@/navigation/types';
import { RootState } from '@/store';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import {
  Screen,
  Heading,
  Text,
  StatCard,
  ProductCard,
  InvestmentCard,
  EmptyState,
  Loading,
  TransactionCard,
} from '@/components';
import { useGetInvestmentSummaryQuery, useGetActiveInvestmentsQuery } from '@/store/api/investmentsApi';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useGetWalletQuery, useGetTransactionsQuery } from '@/store/api/walletApi';

type HomeNavigationProp = StackNavigationProp<HomeStackParamList, 'Home'>;

const { width } = Dimensions.get('window');

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeNavigationProp>();
  const user = useSelector((state: RootState) => state.auth.user);

  const { data: wallet, isLoading: walletLoading } = useGetWalletQuery();
  const { data: transactionsResponse, isLoading: transactionsLoading } = useGetTransactionsQuery({ page: 1, limit: 5 });
  const { data: productsResponse, isLoading: productsLoading } = useGetProductsQuery({ page: 1, limit: 5, status: 'open' });

  const transactions = transactionsResponse?.data || [];

  const [refreshing, setRefreshing] = React.useState(false);
  const [balanceVisible, setBalanceVisible] = React.useState(true);

  // Floating animation for notification badge
  const floatingValue = useSharedValue(0);
  
  useEffect(() => {
    floatingValue.value = withRepeat(
      withSequence(
        withSpring(-3, { damping: 2 }),
        withSpring(0, { damping: 2 })
      ),
      -1,
      true
    );
  }, []);

  const floatingStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatingValue.value }],
  }));

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    setRefreshing(false);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (walletLoading && productsLoading) {
    return (
      <Screen loading>
        <Loading fullScreen />
      </Screen>
    );
  }

  return (
    <View style={styles.screenContainer}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} translucent />
    
        {/* Gradient Header */}
        <LinearGradient
          colors={colors.gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <Animated.View entering={FadeInDown.delay(100).duration(600)} style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <Text variant="caption" style={styles.greetingText}>
                {getGreeting()} 👋
              </Text>
              <Heading level={3} style={styles.userName}>{user?.fullName || 'Investor'}</Heading>
            </View>
            <Animated.View style={floatingStyle}>
              <TouchableOpacity
                style={styles.notificationButton}
                onPress={() => navigation.navigate('Notifications')}
              >
                <Ionicons name="notifications" size={24} color={colors.primary} />
                <View style={styles.notificationBadge} />
              </TouchableOpacity>
            </Animated.View>
          </Animated.View>

            <Animated.View entering={FadeInUp.delay(200).duration(600)} style={styles.walletSection}>
          <View style={styles.walletBalanceCard}>
            <View style={styles.balanceHeader}>
              <Text variant="caption" style={styles.balanceLabel}>Wallet Balance</Text>
              <TouchableOpacity style={{marginLeft: 20}} onPress={() => setBalanceVisible(!balanceVisible)}>
                <Ionicons 
                  name={balanceVisible ? 'eye' : 'eye-off'} 
                  size={20} 
                  color={colors.white} 
                />
              </TouchableOpacity>
            </View>
            <Heading level={2} style={styles.balanceAmount}>
              {balanceVisible 
                ? `₦${wallet?.balance?.toLocaleString() || '0.00'}`
                : '₦••••••'
              }
            </Heading>
            <View style={styles.balanceActions}>
              <TouchableOpacity 
                style={styles.balanceButton}
                onPress={() => navigation.navigate('FundWallet')}
              >
                <Ionicons name="add-circle" size={20} color={colors.primary} />
                <Text variant="label" style={styles.balanceButtonText}>Fund Wallet</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.balanceButton, styles.balanceButtonOutline]}
                onPress={() => navigation.navigate('WithdrawFunds')}
              >
                <Ionicons name="arrow-up-circle" size={20} color={colors.white} />
                <Text variant="label" style={styles.balanceButtonTextWhite}>Withdraw</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Animated.View>

        </LinearGradient>

        {/* Wallet Balance Card */}
          <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.secondary} />
        }
      >
      
        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text variant="label" style={styles.quickActionsTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('MarketplaceTab' as any)}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="trending-up" size={24} color="#4CAF50" />
              </View>
              <Text variant="caption" style={styles.quickActionLabel}>Invest</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('PortfolioTab' as any)}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#F3E5F5' }]}>
                <Ionicons name="briefcase" size={24} color="#9C27B0" />
              </View>
              <Text variant="caption" style={styles.quickActionLabel}>Portfolio</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickActionCard}>
              <View style={[styles.quickActionIcon, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="send" size={24} color="#2196F3" />
              </View>
              <Text variant="caption" style={styles.quickActionLabel}>Transfer</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickActionCard}
              onPress={() => navigation.navigate('MoreServices')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="ellipsis-horizontal" size={24} color="#FF9800" />
              </View>
              <Text variant="caption" style={styles.quickActionLabel}>More</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Transaction History */}
        <View style={styles.section}>
          <Animated.View 
            entering={FadeInLeft.delay(300).duration(600)}
            style={styles.sectionHeader}
          >
            <Heading level={4}>Recent Transactions</Heading>
            {transactions && transactions.length > 0 && (
              <TouchableOpacity onPress={() => navigation.navigate('AllTransactions')}>
                <Text variant="label" style={{ color: colors.primary, fontWeight: '600' }}>
                  See All →
                </Text>
              </TouchableOpacity>
            )}
          </Animated.View>

          {transactionsLoading ? (
            <Loading />
          ) : transactions && transactions.length > 0 ? (
            <View style={styles.transactionsList}>
              {transactions.slice(0, 2).map((transaction, index) => (
                <Animated.View 
                  key={transaction._id} 
                  entering={FadeInDown.delay(400 + index * 50).duration(600)}
                >
                  <TransactionCard 
                    transaction={transaction}
                    onPress={() => navigation.navigate('TransactionDetails', { transactionId: transaction._id })}
                  />
                </Animated.View>
              ))}
            </View>
          ) : (
            <Animated.View entering={FadeInDown.delay(400).duration(600)}>
              <EmptyState
                icon="receipt-outline"
                title="No Transactions Yet"
                description="Your transaction history will appear here"
              />
            </Animated.View>
          )}
        </View>

        {/* Featured Products */}
        <View style={styles.section}>
          <Animated.View 
            entering={FadeInLeft.delay(300).duration(600)}
            style={styles.sectionHeader}
          >
            <Heading level={4}>Featured Investments</Heading>
            <TouchableOpacity onPress={() => navigation.navigate('MarketplaceTab' as any)}>
              <Text variant="label" style={{ color: colors.primary, fontWeight: '600' }}>
                View All →
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {productsLoading ? (
            <Loading />
          ) : productsResponse?.data && productsResponse.data.length > 0 ? (
            <View style={styles.productsList}>
              {productsResponse.data.slice(0, 3).map((product, index) => (
                <Animated.View 
                  key={product._id}
                  entering={FadeInDown.delay(1100 + index * 100).duration(600)}
                >
                  <ProductCard
                    product={product}
                    onPress={() => navigation.navigate('ProductDetails', { productId: product._id })}
                  />
                </Animated.View>
              ))}
            </View>
          ) : (
            <Animated.View entering={FadeInDown.delay(1100).duration(600)}>
              <EmptyState
                icon="basket-outline"
                title="No Products Available"
                description="Check back soon for new investment opportunities"
              />
            </Animated.View>
          )}
        </View>

        {/* Bottom Spacing */}
        <View style={{ height: spacing.xl }} />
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
    // flex: 1,
  },
  headerGradient: {
    paddingHorizontal: spacing.lg,
    paddingTop: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight || 0) + 16,
    paddingBottom: spacing.sm,
    // borderBottomLeftRadius: 24,
    // borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  headerLeft: {
    flex: 1,
  },
  greetingText: {
    color: 'rgba(193, 254, 0, 0.95)',
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  userName: {
    color: colors.white,
    fontSize: typography.fontSize.xl,
    fontWeight: 'bold',
  },
  notificationButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  notificationBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.error,
    borderWidth: 2,
    borderColor: colors.white,
  },
  quickActionPills: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  pill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    gap: spacing.xs,
  },
  pillPrimary: {
    backgroundColor: 'rgba(193, 254, 0, 0.2)',
    borderWidth: 1,
    borderColor: colors.secondary,
  },
  pillSecondary: {
    backgroundColor: colors.secondary,
  },
  pillAccent: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  pillText: {
    color: colors.white,
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
  },
  walletSection: {
    // paddingHorizontal: spacing.lg,
    // marginTop: -spacing.xl,
  },
  walletBalanceCard: {
    // backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.lg,
    alignItems: 'center',
    width: '100%'
    // shadowColor: colors.primary,
    // shadowOffset: { width: 0, height: 4 },
    // shadowOpacity: 0.1,
    // shadowRadius: 12,
    // elevation: 4,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  balanceLabel: {
    color: colors.white
  },
  balanceAmount: {
    color: colors.white,
    fontSize: 40,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  balanceActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    
  },
  balanceButton: {
    flex: 1,
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    backgroundColor: colors.secondary,
    borderRadius: 50,
  },
  balanceButtonOutline: {
    backgroundColor: colors.primary,
    borderWidth: 0,
  },
  balanceButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 15,
  },
  balanceButtonTextWhite: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 15,
  },
  quickActionsSection: {
    padding: spacing.lg,
  },
  quickActionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  quickActionCard: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border.light,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text.primary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  statsSection: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    marginBottom: spacing.md,
    color: colors.gray[900],
    fontWeight: 'bold',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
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
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  investmentsList: {
    gap: spacing.md,
  },
  transactionsList: {
    gap: spacing.sm,
  },
  productsList: {
    gap: spacing.sm,
  },
});

export default HomeScreen;
