import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import Card from '../common/Card';
import { Transaction } from '@/types/wallet.types';

interface TransactionCardProps {
  transaction: Transaction;
  onPress?: () => void;
}

const TransactionCard: React.FC<TransactionCardProps> = ({ transaction, onPress }) => {
  const getTransactionIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'funding':
        return { name: 'arrow-down-circle', color: colors.success };
      case 'withdrawal':
        return { name: 'arrow-up-circle', color: colors.error };
      case 'investment':
        return { name: 'trending-up', color: colors.primary };
      case 'roi_payout':
        return { name: 'wallet', color: colors.success };
      default:
        return { name: 'swap-horizontal', color: colors.gray[500] };
    }
  };

  const getStatusColor = (status: Transaction['status']) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'pending':
      case 'processing':
        return colors.warning;
      case 'failed':
        return colors.error;
      default:
        return colors.gray[400];
    }
  };

  const getTransactionDescription = () => {
    switch (transaction.type) {
      case 'funding':
        return 'Wallet Funding';
      case 'withdrawal':
        return 'Wallet Withdrawal';
      case 'investment':
        return transaction.description || 'Investment Purchase';
      case 'roi_payout':
        return transaction.description || 'Investment Returns';
      default:
        return transaction.description || 'Transaction';
    }
  };

  const isDebit = transaction.type === 'withdrawal' || transaction.type === 'investment';
  const icon = getTransactionIcon(transaction.type);

  return (
    <Card onPress={onPress} variant="outlined" padding="md">
      <View style={styles.container}>
        {/* Icon */}
        <View style={[styles.iconContainer, { backgroundColor: `${icon.color}20` }]}>
          <Ionicons name={icon.name as any} size={24} color={icon.color} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={styles.description} numberOfLines={1}>
            {getTransactionDescription()}
          </Text>
          
          <View style={styles.metaRow}>
            <Text style={styles.date}>
              {new Date(transaction.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
            
            <View style={styles.separator} />
            
            <Text style={styles.time}>
              {new Date(transaction.createdAt).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>

            {transaction.reference && (
              <>
                <View style={styles.separator} />
                <Text style={styles.reference} numberOfLines={1}>
                  {transaction.reference.slice(-8)}
                </Text>
              </>
            )}
          </View>

          {/* Status Badge */}
          {transaction.status !== 'completed' && (
            <View style={styles.statusRow}>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: `${getStatusColor(transaction.status)}20` },
                ]}
              >
                <Text style={[styles.statusText, { color: getStatusColor(transaction.status) }]}>
                  {transaction.status}
                </Text>
              </View>
            </View>
          )}
        </View>

        {/* Amount */}
        <View style={styles.amountContainer}>
          <Text
            style={[
              styles.amount,
              {
                color: isDebit ? colors.error : colors.success,
              },
            ]}
          >
            {isDebit ? '-' : '+'}₦{Math.abs(transaction.amount).toLocaleString()}
          </Text>
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  content: {
    flex: 1,
    marginRight: spacing.sm,
  },
  description: {
    fontSize: typography.fontSize.base,
    fontWeight: '600',
    color: colors.gray[900],
    marginBottom: spacing.xs / 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  date: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
  },
  time: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
  },
  separator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.gray[300],
    marginHorizontal: spacing.xs,
  },
  reference: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[400],
    fontFamily: 'monospace',
  },
  statusRow: {
    marginTop: spacing.xs,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: 4,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  amountContainer: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    marginBottom: spacing.xs / 2,
  },
  balance: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
  },
});

export default TransactionCard;
