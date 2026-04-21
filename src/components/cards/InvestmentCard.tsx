import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import Card from '../common/Card';
import { Investment } from '@/types/investment.types';

interface InvestmentCardProps {
  investment: Investment;
  onPress: () => void;
  variant?: 'default' | 'compact';
}

const InvestmentCard: React.FC<InvestmentCardProps> = ({
  investment,
  onPress,
  variant = 'default',
}) => {
  const isCompact = variant === 'compact';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return colors.success;
      case 'completed':
        return colors.primary;
      case 'cancelled':
        return colors.error;
      case 'pending':
        return colors.warning;
      default:
        return colors.gray[400];
    }
  };

  const calculateProgress = () => {
    if (!investment.startDate || !investment.endDate) return 0;
    
    const start = new Date(investment.startDate).getTime();
    const end = new Date(investment.endDate).getTime();
    const now = Date.now();
    
    const total = end - start;
    const elapsed = now - start;
    
    return Math.min(Math.max((elapsed / total) * 100, 0), 100);
  };

  const getDaysRemaining = () => {
    if (!investment.endDate) return 0;
    
    const maturity = new Date(investment.endDate).getTime();
    const now = Date.now();
    const diff = maturity - now;
    
    return Math.max(Math.ceil(diff / (1000 * 60 * 60 * 24)), 0);
  };

  const progress = calculateProgress();
  const daysRemaining = getDaysRemaining();

  return (
    <Card onPress={onPress} variant="default" padding="md">
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.productName} numberOfLines={1}>
            {investment.product?.name || 'Investment'}
          </Text>
          <Text style={styles.investmentId}>#{investment._id.slice(-8)}</Text>
        </View>

        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(investment.status) }]}>
          <Text style={styles.statusText}>{investment.status}</Text>
        </View>
      </View>

      {/* Investment Details */}
      <View style={styles.amountContainer}>
        <View style={styles.investmentRow}>
          <Text style={styles.amountLabel}>Quantity</Text>
          <Text style={styles.amountValue}>
            {investment.quantity} {investment.product?.unitType || 'units'}
          </Text>
        </View>
        <View style={styles.investmentRow}>
          <Text style={styles.amountLabel}>Total Investment</Text>
          <Text style={styles.amountValue}>₦{investment.totalInvestment?.toLocaleString() || '0'}</Text>
        </View>
      </View>

      {/* Progress Bar */}
      {investment.status === 'active' && (
        <View style={styles.progressSection}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Progress</Text>
            <Text style={styles.progressPercentage}>{progress.toFixed(0)}%</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${progress}%` }]} />
          </View>
          <View style={styles.daysRemaining}>
            <Ionicons name="time-outline" size={14} color={colors.gray[500]} />
            <Text style={styles.daysRemainingText}>{daysRemaining} days remaining</Text>
          </View>
        </View>
      )}

      {/* Metrics Row */}
      <View style={styles.metricsRow}>
        {/* ROI Percentage */}
        <View style={styles.metricItem}>
          <View style={styles.metricIcon}>
            <Ionicons name="trending-up" size={20} color={colors.success} />
          </View>
          <View style={styles.metricContent}>
            <Text style={styles.metricLabel}>ROI</Text>
            <Text style={styles.metricValue}>
              {investment.roiPercentage ? `${investment.roiPercentage.toFixed(2)}%` : '0%'}
            </Text>
          </View>
        </View>

        {/* Current Value */}
        <View style={styles.metricItem}>
          <View style={styles.metricIcon}>
            <Ionicons name="wallet-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.metricContent}>
            <Text style={styles.metricLabel}>Current Value</Text>
            <Text style={styles.metricValue}>
              ₦{investment.currentValue?.toLocaleString() || '0'}
            </Text>
          </View>
        </View>
      </View>

      {/* Footer */}
      {!isCompact && (
        <View style={styles.footer}>
          <View style={styles.dateInfo}>
            <Ionicons name="calendar-outline" size={14} color={colors.gray[500]} />
            <Text style={styles.dateText}>
              {new Date(investment.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </Text>
          </View>

          {investment.endDate && (
            <View style={styles.dateInfo}>
              <Ionicons name="flag-outline" size={14} color={colors.gray[500]} />
              <Text style={styles.dateText}>
                Matures:{' '}
                {new Date(investment.endDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Action Button */}
      {investment.status === 'active' && !isCompact && (
        <TouchableOpacity style={styles.actionButton} onPress={onPress}>
          <Text style={styles.actionButtonText}>View Details</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.primary} />
        </TouchableOpacity>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  headerLeft: {
    flex: 1,
    marginRight: spacing.sm,
  },
  productName: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.gray[900],
    marginBottom: spacing.xs / 2,
  },
  investmentId: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: 12,
  },
  statusText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
    color: '#FFFFFF',
    textTransform: 'capitalize',
  },
  amountContainer: {
    backgroundColor: colors.gray[50],
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  investmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.gray[600],
  },
  amountValue: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.gray[900],
  },
  progressSection: {
    marginBottom: spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  progressLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.gray[600],
  },
  progressPercentage: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.primary,
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: colors.gray[200],
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressBar: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  daysRemaining: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  daysRemainingText: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
    marginLeft: spacing.xs / 2,
  },
  metricsRow: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.gray[200],
    marginBottom: spacing.md,
  },
  metricItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.gray[50],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  metricContent: {
    flex: 1,
  },
  metricLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
    marginBottom: spacing.xs / 2,
  },
  metricValue: {
    fontSize: typography.fontSize.base,
    fontWeight: '700',
    color: colors.gray[900],
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
  },
  dateInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: spacing.md,
    marginBottom: spacing.xs,
  },
  dateText: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
    marginLeft: spacing.xs / 2,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderColor: colors.gray[200],
    marginTop: spacing.sm,
  },
  actionButtonText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.primary,
    marginRight: spacing.xs / 2,
  },
});

export default InvestmentCard;
