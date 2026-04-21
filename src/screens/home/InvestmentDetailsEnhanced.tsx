import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import type { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { HomeStackParamList } from '@/navigation/types';
import { Screen, Heading, Text, Card, Badge, PerformanceChart, ROIChart, Loading } from '@/components';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { useGetInvestmentQuery } from '@/store/api/investmentsApi';

type InvestmentDetailsNavigationProp = StackNavigationProp<HomeStackParamList, 'InvestmentDetails'>;
type InvestmentDetailsRouteProp = RouteProp<HomeStackParamList, 'InvestmentDetails'>;

const InvestmentDetailsEnhanced: React.FC = () => {
  const navigation = useNavigation<InvestmentDetailsNavigationProp>();
  const route = useRoute<InvestmentDetailsRouteProp>();
  const { investmentId } = route.params;

  const { data: investment, isLoading } = useGetInvestmentQuery(investmentId);

  if (isLoading) {
    return <Loading />;
  }

  if (!investment) {
    return (
      <Screen safeArea>
        <View style={styles.container}>
          <Text variant="body" color={colors.gray[600]} align="center">
            Investment not found
          </Text>
        </View>
      </Screen>
    );
  }

  // Mock performance data (replace with real data from API)
  const performanceData = [
    { date: '2024-01-01', value: investment.totalInvestment || 0 },
    { date: '2024-02-01', value: (investment.totalInvestment || 0) * 1.05 },
    { date: '2024-03-01', value: (investment.totalInvestment || 0) * 1.08 },
    { date: '2024-04-01', value: (investment.totalInvestment || 0) * 1.12 },
    { date: '2024-05-01', value: (investment.totalInvestment || 0) * 1.15 },
    { date: '2024-06-01', value: investment.currentValue || 0 },
  ];

  const returns = (investment.currentValue || 0) - (investment.totalInvestment || 0);
  const distributionData = [
    { label: 'Principal', value: investment.totalInvestment || 0, color: colors.primary },
    { label: 'Returns', value: returns, color: colors.success },
  ];

  const getStatusColor = () => {
    switch (investment.status) {
      case 'active':
        return colors.success;
      case 'completed':
        return colors.info;
      case 'cancelled':
        return colors.error;
      default:
        return colors.gray[500];
    }
  };

  return (
      <ScrollView style={styles.scrollView}>
        <View style={styles.container}>
          {/* Header */}
          {/* <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={colors.gray[900]} />
            </TouchableOpacity>
            <Heading level={3}>Investment Details</Heading>
            <View style={{ width: 24 }} />
          </View> */}

          {/* Investment Summary */}
          <Card variant="default" padding="lg">
            <View style={styles.summaryHeader}>
              <Heading level={2} color={getStatusColor()}>
                ₦{(investment.totalInvestment || 0).toLocaleString()}
              </Heading>
              <Badge
                text={investment.status}
                variant={
                  investment.status === 'active'
                    ? 'success'
                    : investment.status === 'completed'
                    ? 'info'
                    : 'error'
                }
              />
            </View>
            <Text variant="body" color={colors.gray[600]} style={styles.productName}>
              {investment.product.name}
            </Text>

            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text variant="caption" color={colors.gray[600]}>
                  Returns
                </Text>
                <Text variant="body" weight="600" color={colors.success}>
                  ₦{(returns || 0).toLocaleString()}
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text variant="caption" color={colors.gray[600]}>
                  ROI
                </Text>
                <Text variant="body" weight="600" color={colors.success}>
                  {(investment.roiPercentage || 0).toFixed(2)}%
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text variant="caption" color={colors.gray[600]}>
                  Duration
                </Text>
                <Text variant="body" weight="600" color={colors.gray[900]}>
                  {investment.duration || 0} days
                </Text>
              </View>
              <View style={styles.metricItem}>
                <Text variant="caption" color={colors.gray[600]}>
                  Started
                </Text>
                <Text variant="body" weight="600" color={colors.gray[900]}>
                  {new Date(investment.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </View>
            </View>
          </Card>

          {/* Performance Chart */}
          <PerformanceChart
            data={performanceData}
            title="Investment Performance"
            valuePrefix="₦"
            height={220}
          />

          {/* Distribution Chart */}
          <ROIChart
            data={distributionData}
            title="Investment Breakdown"
            centerLabel="Total Value"
            centerValue={`₦${(investment.currentValue || 0).toLocaleString()}`}
          />

          {/* Investment Info */}
          <Card variant="default" padding="lg">
            <Text variant="label" color={colors.gray[700]} style={styles.sectionTitle}>
              Investment Information
            </Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoRow}>
                <Text variant="caption" color={colors.gray[600]}>
                  Investment ID
                </Text>
                <Text variant="body" color={colors.gray[900]}>
                  {investment._id.slice(-8)}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text variant="caption" color={colors.gray[600]}>
                  Category
                </Text>
                <Text variant="body" color={colors.gray[900]}>
                  {investment.product.category}
                </Text>
              </View>
              <View style={styles.infoRow}>
                <Text variant="caption" color={colors.gray[600]}>
                  Status
                </Text>
                <Text variant="body" color={colors.gray[900]} style={{ textTransform: 'capitalize' }}>
                  {investment.status}
                </Text>
              </View>
              {investment.maturityDate && (
                <View style={styles.infoRow}>
                  <Text variant="caption" color={colors.gray[600]}>
                    Maturity Date
                  </Text>
                  <Text variant="body" color={colors.gray[900]}>
                    {new Date(investment.maturityDate).toLocaleDateString()}
                  </Text>
                </View>
              )}
            </View>
          </Card>
        </View>
      </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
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
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  productName: {
    marginBottom: spacing.lg,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: spacing.md,
    gap: spacing.md,
  },
  metricItem: {
    width: '47%',
    padding: spacing.md,
    backgroundColor: colors.gray[50],
    borderRadius: 8,
    gap: spacing.xs,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  infoGrid: {
    gap: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

export default InvestmentDetailsEnhanced;
