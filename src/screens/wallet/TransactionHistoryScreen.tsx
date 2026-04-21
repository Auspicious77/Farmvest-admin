import React from 'react';
import { View, StyleSheet, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { WalletStackParamList } from '@/navigation/types';
import { useGetTransactionsQuery } from '@/store/api/walletApi';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Loading, EmptyState, TransactionCard } from '@/components';

type TransactionHistoryNavigationProp = StackNavigationProp<WalletStackParamList, 'TransactionHistory'>;

const TransactionHistoryScreen: React.FC = () => {
  const navigation = useNavigation<TransactionHistoryNavigationProp>();
  
  const {
    data,
    isLoading,
    refetch,
    isFetching,
  } = useGetTransactionsQuery({ limit: 100 });
  
  const transactions = data?.data || [];

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Screen safeArea>
      <View style={styles.container}>
        {/* Transactions List */}
        {transactions.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            title="No Transactions"
            description="You haven't made any transactions yet"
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
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  listContainer: {
    paddingBottom: spacing.lg,
  },
  separator: {
    height: spacing.md,
  },
});

export default TransactionHistoryScreen;
