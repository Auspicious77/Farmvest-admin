import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { AccountStackParamList } from '@/navigation/types';
import { RootState } from '@/store';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Text, Card, Badge, Button } from '@/components';

type KYCStatusNavigationProp = StackNavigationProp<AccountStackParamList, 'KYCStatus'>;

const KYCStatusScreen: React.FC = () => {
  const navigation = useNavigation<KYCStatusNavigationProp>();
  const user = useSelector((state: RootState) => state.auth.user);

  const getStatusConfig = () => {
    switch (user?.kycStatus) {
      case 'verified':
        return {
          icon: 'checkmark-circle' as const,
          iconColor: colors.success,
          title: 'KYC Verified',
          description: 'Your identity has been successfully verified. You now have access to all features.',
          badge: { text: 'Verified', variant: 'success' as const },
        };
      case 'pending':
        return {
          icon: 'time' as const,
          iconColor: colors.warning,
          title: 'Verification Pending',
          description: 'Your KYC verification is being reviewed. This usually takes 24-48 hours.',
          badge: { text: 'Pending', variant: 'warning' as const },
        };
      case 'rejected':
        return {
          icon: 'close-circle' as const,
          iconColor: colors.error,
          title: 'Verification Rejected',
          description: 'Your KYC verification was rejected. Please check the details and try again.',
          badge: { text: 'Rejected', variant: 'error' as const },
        };
      default:
        return {
          icon: 'alert-circle' as const,
          iconColor: colors.gray[400],
          title: 'Not Verified',
          description: 'Complete your KYC verification to unlock all features.',
          badge: { text: 'Unverified', variant: 'warning' as const },
        };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <Screen safeArea>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.gray[900]} />
          </TouchableOpacity>
          <Heading level={3}>KYC Status</Heading>
          <View style={{ width: 24 }} />
        </View>

        {/* Status Card */}
        <Card variant="default" padding="xl">
          <View style={styles.statusIcon}>
            <Ionicons name={statusConfig.icon} size={80} color={statusConfig.iconColor} />
          </View>
          <Heading level={3} align="center">
            {statusConfig.title}
          </Heading>
          <Text variant="body" color={colors.gray[600]} align="center" style={styles.description}>
            {statusConfig.description}
          </Text>
          <View style={styles.badgeContainer}>
            <Badge text={statusConfig.badge.text} variant={statusConfig.badge.variant} />
          </View>
        </Card>

        {/* Verification Details */}
        {user?.kycStatus !== 'unverified' && (
          <Card variant="outlined" padding="md">
            <Text variant="label" color={colors.gray[700]} style={styles.detailsTitle}>
              Verification Details
            </Text>
            <View style={styles.detailsList}>
              <View style={styles.detailRow}>
                <Text variant="caption" color={colors.gray[600]}>
                  BVN Verified
                </Text>
                <View style={styles.detailValue}>
                  <Ionicons
                    name={user?.bvnVerified ? 'checkmark-circle' : 'close-circle'}
                    size={16}
                    color={user?.bvnVerified ? colors.success : colors.error}
                  />
                  <Text variant="body" weight="600">
                    {user?.bvnVerified ? 'Yes' : 'No'}
                  </Text>
                </View>
              </View>
              <View style={styles.detailRow}>
                <Text variant="caption" color={colors.gray[600]}>
                  NIN Verified
                </Text>
                <View style={styles.detailValue}>
                  <Ionicons
                    name={user?.ninVerified ? 'checkmark-circle' : 'close-circle'}
                    size={16}
                    color={user?.ninVerified ? colors.success : colors.error}
                  />
                  <Text variant="body" weight="600">
                    {user?.ninVerified ? 'Yes' : 'No'}
                  </Text>
                </View>
              </View>
              <View style={styles.detailRow}>
                <Text variant="caption" color={colors.gray[600]}>
                  Wallet Tier
                </Text>
                <Badge text={user?.walletTier || 'basic'} variant="info" size="small" />
              </View>
            </View>
          </Card>
        )}

        {/* Action Button */}
        {user?.kycStatus === 'unverified' && (
          <Button
            title="Start Verification"
            variant="primary"
            fullWidth
            icon="arrow-forward"
            iconPosition="right"
            onPress={() => navigation.navigate('VerifyKYC')}
          />
        )}

        {user?.kycStatus === 'rejected' && (
          <Button
            title="Try Again"
            variant="primary"
            fullWidth
            icon="refresh"
            iconPosition="right"
            onPress={() => navigation.navigate('VerifyKYC')}
          />
        )}

        {/* Benefits Card */}
        {user?.kycStatus === 'verified' && (
          <Card variant="default" padding="md">
            <View style={styles.benefitsHeader}>
              <Ionicons name="star" size={24} color={colors.primary} />
              <Text variant="label" color={colors.gray[700]}>
                Verified Benefits
              </Text>
            </View>
            <View style={styles.benefitsList}>
              <View style={styles.benefitItem}>
                <Ionicons name="checkmark" size={16} color={colors.success} />
                <Text variant="caption" color={colors.gray[600]}>
                  Unlimited transaction limits
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <Ionicons name="checkmark" size={16} color={colors.success} />
                <Text variant="caption" color={colors.gray[600]}>
                  Access to premium investments
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <Ionicons name="checkmark" size={16} color={colors.success} />
                <Text variant="caption" color={colors.gray[600]}>
                  Priority customer support
                </Text>
              </View>
              <View style={styles.benefitItem}>
                <Ionicons name="checkmark" size={16} color={colors.success} />
                <Text variant="caption" color={colors.gray[600]}>
                  Instant withdrawals
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Help Text */}
        <Card variant="outlined" padding="sm">
          <View style={styles.helpRow}>
            <Ionicons name="help-circle-outline" size={16} color={colors.info} />
            <Text variant="caption" color={colors.gray[600]} style={styles.helpText}>
              Need help with verification? Contact our support team
            </Text>
          </View>
        </Card>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusIcon: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  description: {
    marginTop: spacing.md,
  },
  badgeContainer: {
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  detailsTitle: {
    marginBottom: spacing.md,
  },
  detailsList: {
    gap: spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  benefitsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  benefitsList: {
    gap: spacing.sm,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  helpRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  helpText: {
    flex: 1,
  },
});

export default KYCStatusScreen;
