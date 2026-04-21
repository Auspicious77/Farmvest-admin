import React, { useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { useGetTransactionsQuery } from '@/store/api/walletApi';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Loading, EmptyState, TransactionCard } from '@/components';

type AllTransactionsNavigationProp = StackNavigationProp<AccountStackParamList, 'TransactionHistory'>;

type FilterType = 'all' | 'funding' | 'withdrawal' | 'investment' | 'roi_payout';

const AllTransactionsScreen: React.FC = () => {
  const navigation = useNavigation<AllTransactionsNavigationProp>();
  const [selectedFilter, setSelectedFilter] = useState<FilterType>('all');
  
  const {
    data,
    isLoading,
    refetch,
    isFetching,
  } = useGetTransactionsQuery({ 
    limit: 100,
    ...(selectedFilter !== 'all' && { type: selectedFilter })
  });
  
  const transactions = data?.data || [];

  const filters: { label: string; value: FilterType; icon: string }[] = [
    { label: 'All', value: 'all', icon: 'list' },
    { label: 'Funding', value: 'funding', icon: 'arrow-down-circle' },
    { label: 'Withdrawal', value: 'withdrawal', icon: 'arrow-up-circle' },
    { label: 'Investment', value: 'investment', icon: 'trending-up' },
    { label: 'Returns', value: 'roi_payout', icon: 'wallet' },
  ];

  if (isLoading) {
    return (
      <Screen safeArea>
        <Loading fullScreen />
      </Screen>
    );
  }

  return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Heading level={3}>All Transactions</Heading>
          <Text variant="body" color={colors.gray[600]}>
            {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
          </Text>
        </View>

        {/* Filters */}
        <View style={styles.filtersContainer}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={filters}
            keyExtractor={(item) => item.value}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  selectedFilter === item.value && styles.filterChipActive,
                ]}
                onPress={() => setSelectedFilter(item.value)}
              >
                <Ionicons
                  name={item.icon as any}
                  size={16}
                  color={selectedFilter === item.value ? colors.white : colors.gray[600]}
                />
                <Text
                  variant="label"
                  style={[
                    styles.filterLabel,
                    selectedFilter === item.value && styles.filterLabelActive,
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={{ width: spacing.sm }} />}
            contentContainerStyle={styles.filtersContent}
          />
        </View>

        {/* Transactions List */}
        {transactions.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title={selectedFilter === 'all' ? 'No Transactions' : `No ${filters.find(f => f.value === selectedFilter)?.label} Transactions`}
            description={selectedFilter === 'all' 
              ? "You haven't made any transactions yet" 
              : `No ${filters.find(f => f.value === selectedFilter)?.label.toLowerCase()} transactions found`}
            actionText={selectedFilter !== 'all' ? 'Clear Filter' : undefined}
            onAction={selectedFilter !== 'all' ? () => setSelectedFilter('all') : undefined}
          />
        ) : (
          <FlatList
            data={transactions}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <TransactionCard
                transaction={item}
                onPress={() =>
                  navigation.navigate('TransactionDetails', { transactionId: item._id })
                }
              />
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            refreshControl={
              <RefreshControl
                refreshing={isFetching}
                onRefresh={refetch}
                tintColor={colors.primary}
              />
            }
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>

  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  filtersContainer: {
    marginBottom: spacing.md,
  },
  filtersContent: {
    paddingHorizontal: spacing.lg,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    backgroundColor: colors.gray[100],
    borderWidth: 1,
    borderColor: colors.gray[200],
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterLabel: {
    color: colors.gray[600],
    fontWeight: '600',
  },
  filterLabelActive: {
    color: colors.white,
  },
  listContainer: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  separator: {
    height: spacing.sm,
  },
});

export default AllTransactionsScreen;
