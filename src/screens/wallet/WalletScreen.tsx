import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSelector } from 'react-redux';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { WalletStackParamList } from '@/navigation/types';
import { RootState } from '@/store';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import {
  Screen,
  Heading,
  Text,
  TransactionCard,
  EmptyState,
  Loading,
  Avatar,
} from '@/components';
import { useGetWalletQuery, useGetTransactionsQuery } from '@/store/api/walletApi';

type WalletNavigationProp = StackNavigationProp<WalletStackParamList, 'Wallet'>;

const WalletScreen: React.FC = () => {
  const navigation = useNavigation<WalletNavigationProp>();
  const user = useSelector((state: RootState) => state.auth.user);
  const { data: wallet, isLoading: walletLoading, refetch: refetchWallet } = useGetWalletQuery();
  const { data: transactionsResponse, isLoading: transactionsLoading } = useGetTransactionsQuery({
    page: 1,
    limit: 5,
  });

  const [refreshing, setRefreshing] = React.useState(false);
  const [balanceVisible, setBalanceVisible] = React.useState(true);

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await refetchWallet();
    setRefreshing(false);
  }, [refetchWallet]);

  const transactions = transactionsResponse?.data || [];

  if (walletLoading) {
    return (
      <Screen loading>
        <Loading fullScreen />
      </Screen>
    );
  }

  return (
    <Screen safeArea>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* Balance Card */}
        <View style={styles.balanceSection}>
          <LinearGradient
            colors={colors.gradients.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.balanceCard}
          >
            {/* Profile Section */}
            <View style={styles.profileSection}>
              <View style={styles.profileLeft}>
                <Avatar
                  name={user?.fullName || ''}
                  uri={user?.profilePicture}
                  size={50}
                />
                <View style={styles.greetingContainer}>
                  <Text variant="caption" style={styles.greetingText}>
                    Hi, {user?.fullName?.split(' ')[0] || 'Investor'}👋
                  </Text>
                  <Text variant="caption" style={styles.welcomeText}>
                    Welcome back to your investment
                  </Text>
                </View>
              </View>
              <TouchableOpacity 
                style={styles.visibilityButton}
                onPress={() => setBalanceVisible(!balanceVisible)}
              >
                <Ionicons 
                  name={balanceVisible ? 'eye' : 'eye-off'} 
                  size={24} 
                  color={colors.secondary} 
                />
              </TouchableOpacity>
            </View>

            {/* Balance Display */}
            <View style={styles.balanceDisplay}>
              <Text variant="caption" style={styles.balanceLabel}>
                Wallet Balance
              </Text>
              <Heading level={1} style={styles.balanceAmount}>
                {balanceVisible 
                  ? `₦${wallet?.balance.toLocaleString() || '0.00'}`
                  : '₦••••••'
                }
              </Heading>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                style={[styles.actionButton, styles.fundButton]}
                onPress={() => navigation.navigate('FundWallet')}
              >
                <Ionicons name="add-circle" size={20} color={colors.primary} />
                <Text variant="label" style={styles.fundButtonText}>Fund Wallet</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.actionButton, styles.withdrawButton]}
                onPress={() => navigation.navigate('WithdrawFunds')}
              >
                <Ionicons name="arrow-up-circle" size={20} color={colors.white} />
                <Text variant="label" style={styles.withdrawButtonText}>Withdraw</Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActionsSection}>
          <Text variant="label" style={styles.quickActionsTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity style={styles.quickActionCard}>
              <View style={[styles.quickActionIcon, { backgroundColor: '#E8F5E9' }]}>
                <Ionicons name="trending-up" size={24} color="#4CAF50" />
              </View>
              <Text variant="caption" style={styles.quickActionLabel}>Invest</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickActionCard}>
              <View style={[styles.quickActionIcon, { backgroundColor: '#E3F2FD' }]}>
                <Ionicons name="send" size={24} color="#2196F3" />
              </View>
              <Text variant="caption" style={styles.quickActionLabel}>Transfer</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.quickActionCard}>
              <View style={[styles.quickActionIcon, { backgroundColor: '#FFF3E0' }]}>
                <Ionicons name="receipt" size={24} color="#FF9800" />
              </View>
              <Text variant="caption" style={styles.quickActionLabel}>Bill payment</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Virtual Account Info */}
        {wallet?.virtualAccount && (
          <View style={styles.virtualAccountCard}>
            <Text variant="label" style={styles.virtualAccountTitle}>Virtual Account Details</Text>
            <View style={styles.virtualAccountInfo}>
              <View style={styles.infoRow}>
                <Text variant="caption" color={colors.gray[600]}>
                  Account Number
                </Text>
                <TouchableOpacity style={styles.copyButton}>
                  <Text variant="label" color={colors.primary}>
                    {wallet.virtualAccount.accountNumber}
                  </Text>
                  <Ionicons name="copy-outline" size={16} color={colors.primary} />
                </TouchableOpacity>
              </View>
              <View style={styles.infoRow}>
                <Text variant="caption" color={colors.gray[600]}>
                  Bank
                </Text>
                <Text variant="label">{wallet.virtualAccount.bankName}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text variant="caption" color={colors.gray[600]}>
                  Account Name
                </Text>
                <Text variant="label">{wallet.virtualAccount.accountName}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Recent Transactions */}
        <View style={styles.transactionsSection}>
          <View style={styles.transactionsHeader}>
            <Heading level={4}>Recent Transactions</Heading>
            {transactions.length > 0 && (
              <TouchableOpacity onPress={() => navigation.navigate('TransactionHistory')}>
                <Text variant="label" color={colors.primary}>
                  See All
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {transactionsLoading ? (
            <Loading />
          ) : transactions.length > 0 ? (
            <View style={styles.transactionsList}>
              {transactions.slice(0, 5).map((transaction) => (
                <TransactionCard
                  key={transaction._id}
                  transaction={transaction}
                  onPress={() =>
                    navigation.navigate('TransactionDetails', { transactionId: transaction._id })
                  }
                />
              ))}
            </View>
          ) : (
            <EmptyState
              icon="receipt-outline"
              title="No Transactions Yet"
              description="Your transaction history will appear here"
            />
          )}
        </View>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.gray[50],
  },
  balanceSection: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
  },
  balanceCard: {
    borderRadius: 24,
    padding: spacing.lg,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
  },
  profileSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  profileLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  greetingContainer: {
    gap: 4,
  },
  greetingText: {
    color: colors.white,
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
  welcomeText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: typography.fontSize.xs,
  },
  visibilityButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(193, 254, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  balanceDisplay: {
    marginBottom: spacing.lg,
  },
  balanceLabel: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: typography.fontSize.xs,
    marginBottom: spacing.xs,
  },
  balanceAmount: {
    color: colors.white,
    fontSize: 36,
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    borderRadius: 12,
    gap: spacing.xs,
  },
  fundButton: {
    backgroundColor: colors.secondary,
  },
  fundButtonText: {
    color: colors.primary,
    fontWeight: '600',
  },
  withdrawButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  withdrawButtonText: {
    color: colors.white,
    fontWeight: '600',
  },
  quickActionsSection: {
    padding: spacing.lg,
    paddingTop: 0,
  },
  quickActionsTitle: {
    marginBottom: spacing.md,
    color: colors.gray[900],
    fontWeight: '600',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  quickActionCard: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.sm,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionLabel: {
    color: colors.gray[700],
    fontSize: typography.fontSize.xs,
    textAlign: 'center',
  },
  virtualAccountCard: {
    backgroundColor: colors.white,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  virtualAccountTitle: {
    marginBottom: spacing.md,
    color: colors.gray[900],
    fontWeight: '600',
  },
  virtualAccountInfo: {
    gap: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  transactionsSection: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  transactionsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  transactionsList: {
    gap: spacing.sm,
  },
});

export default WalletScreen;
