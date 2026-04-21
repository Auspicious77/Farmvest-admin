import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Alert, TextInput, Modal } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { HomeStackParamList } from '@/navigation/types';
import { Screen, Heading, Text, Card, Badge, Loading, EmptyState, Button } from '@/components';
import { spacing } from '@/theme/spacing';
import { colors } from '@/theme/colors';
import { useGetInvestmentQuery, useGetInvestmentPerformanceQuery, useWithdrawInvestmentMutation } from '@/store/api/investmentsApi';
import { LineChart } from 'react-native-gifted-charts';

type InvestmentDetailsNavigationProp = StackNavigationProp<HomeStackParamList, 'InvestmentDetails'>;
type InvestmentDetailsRouteProp = RouteProp<HomeStackParamList, 'InvestmentDetails'>;

type TimeFilter = '7' | '30' | '90' | '180' | '365';

const InvestmentDetailsScreen: React.FC = () => {
  const navigation = useNavigation<InvestmentDetailsNavigationProp>();
  const route = useRoute<InvestmentDetailsRouteProp>();
  const { investmentId } = route.params;

  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30');
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');

  const { data: investment, isLoading: investmentLoading } = useGetInvestmentQuery(investmentId);
  const { data: performanceData, isLoading: performanceLoading } = useGetInvestmentPerformanceQuery(
    { investmentId, days: parseInt(timeFilter) },
    { skip: !investmentId }
  );
  const [withdrawInvestment, { isLoading: isWithdrawing }] = useWithdrawInvestmentMutation();

  // Check if investment has matured
  const hasMatured = investment ? new Date() >= new Date(investment.endDate) : false;
  const canWithdraw = hasMatured && investment?.status === 'active';
  const isWithdrawn = investment?.status === 'withdrawn';

  const handleWithdraw = () => {
    if (!canWithdraw) return;
    setShowPinModal(true);
  };

  const confirmWithdraw = async () => {
    if (pin.length !== 6) {
      Alert.alert('Error', 'Please enter a 6-digit PIN');
      return;
    }

    try {
      const result = await withdrawInvestment({
        investmentId,
        pin,
      }).unwrap();

      setShowPinModal(false);
      setPin('');

      Alert.alert(
        'Withdrawal Successful',
        `₦${result.payout.totalPayout.toLocaleString()} has been credited to your wallet.\n\nPrincipal: ₦${result.payout.principal.toLocaleString()}\nNet ROI: ₦${result.payout.netROI.toLocaleString()}\nPlatform Fee: ₦${result.payout.platformFee.toLocaleString()}`,
        [
          {
            text: 'View Wallet',
            onPress: () => navigation.navigate('Home'),
          },
          { text: 'OK' },
        ]
      );
    } catch (error: any) {
      Alert.alert('Withdrawal Failed', error?.data?.message || 'An error occurred');
      setPin('');
    }
  };

  // Transform performance data for chart - MUST be before early returns
  const screenWidth = Dimensions.get('window').width;

  const chartData = React.useMemo(() => {
    if (!performanceData || performanceData.length === 0) {
      return [];
    }

    // Ensure we have valid data
    const validData = performanceData.filter(point => point.value && point.value > 0);

    if (validData.length === 0) {
      return [];
    }

    // Transform to gifted-charts format
    return validData.map((point, index) => {
      let label = '';
      if (point.dateLabel) {
        label = point.dateLabel;
      } else if (point.date) {
        const d = new Date(point.date);
        label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }

      return {
        value: point.value || 0,
        label: label,
        dataPointText: '', // Hide individual point labels
      };
    });
  }, [performanceData]);

  const returns = (investment?.currentValue || 0) - (investment?.totalInvestment || 0);
  const roiPercent = investment?.totalInvestment ? ((returns / investment.totalInvestment) * 100) : 0;

  if (investmentLoading) {
    return <Loading />;
  }

  if (!investment) {
    return (
      <Screen safeArea>
        <View style={styles.container}>
          <EmptyState
            icon="alert-circle-outline"
            title="Investment Not Found"
            description="This investment could not be loaded"
          />
        </View>
      </Screen>
    );
  }

  const getStatusColor = () => {
    switch (investment.status) {
      case 'active': return colors.success;
      case 'completed': return colors.info;
      case 'withdrawn': return colors.warning;
      default: return colors.gray[500];
    }
  };

  const renderTimeFilter = (days: TimeFilter, label: string) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        timeFilter === days && styles.filterButtonActive,
      ]}
      onPress={() => setTimeFilter(days)}
    >
      <Text
        variant="caption"
        weight="600"
        color={timeFilter === days ? colors.white : colors.gray[600]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
 
        {/* Summary Card */}
        <Card variant="default" padding="lg">
          <View style={styles.summaryHeader}>
            <View>
              <Text variant="caption" color={colors.gray[600]}>Total Investment</Text>
              <Heading level={2} color={colors.gray[900]}>
                ₦{(investment.totalInvestment || 0).toLocaleString()}
              </Heading>
            </View>
            <Badge
              text={investment.status}
              variant={
                investment.status === 'active' ? 'success' :
                  investment.status === 'completed' ? 'info' : 'warning'
              }
            />
          </View>

          <Text variant="body" color={colors.gray[700]} style={styles.productName}>
            {investment.product?.name || 'Unknown Product'}
          </Text>

          {/* Metrics Grid */}
          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Text variant="caption" color={colors.gray[600]}>Current Value</Text>
              <Text variant="body" weight="600" color={colors.gray[900]}>
                ₦{(investment.currentValue || 0).toLocaleString()}
              </Text>
            </View>
            <View style={styles.metricItem}>
              <Text variant="caption" color={colors.gray[600]}>Returns</Text>
              <Text variant="body" weight="600" color={returns >= 0 ? colors.success : colors.error}>
                ₦{(returns || 0).toLocaleString()}
              </Text>
            </View>
            <View style={styles.metricItem}>
              <Text variant="caption" color={colors.gray[600]}>ROI</Text>
              <Text variant="body" weight="600" color={roiPercent >= 0 ? colors.success : colors.error}>
                {roiPercent.toFixed(2)}%
              </Text>
            </View>
            <View style={styles.metricItem}>
              <Text variant="caption" color={colors.gray[600]}>Duration</Text>
              <Text variant="body" weight="600" color={colors.gray[900]}>
                {investment.duration || 0} days
              </Text>
            </View>
          </View>
        </Card>

        {/* Withdraw Button */}
        {!isWithdrawn && (
          <TouchableOpacity
            style={[
              styles.withdrawButton,
              !canWithdraw && styles.withdrawButtonDisabled,
            ]}
            onPress={handleWithdraw}
            disabled={!canWithdraw || isWithdrawing}
            activeOpacity={0.7}
          >
            <View style={styles.withdrawButtonContent}>
              <Ionicons
                name={canWithdraw ? "wallet" : "lock-closed"}
                size={20}
                color={canWithdraw ? colors.white : colors.gray[400]}
              />
              <Text
                variant="body"
                weight="600"
                color={canWithdraw ? colors.white : colors.gray[400]}
              >
                {isWithdrawing ? 'Processing...' : canWithdraw ? 'Withdraw to Wallet' : hasMatured ? 'Already Withdrawn' : 'Withdraw After Maturity'}
              </Text>
            </View>
            {!hasMatured && (
              <Text variant="small" color={colors.gray[400]} style={{ marginTop: 4 }}>
                Matures on {new Date(investment?.endDate || '').toLocaleDateString()}
              </Text>
            )}
          </TouchableOpacity>
        )}

        {isWithdrawn && (
          <Card variant="outlined" padding="md">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Ionicons name="checkmark-circle" size={24} color={colors.success} />
              <View style={{ flex: 1 }}>
                <Text variant="body" weight="600" color={colors.success}>
                  Investment Withdrawn
                </Text>
                <Text variant="small" color={colors.gray[600]}>
                  Funds have been transferred to your wallet
                </Text>
              </View>
            </View>
          </Card>
        )}

        {/* Performance Chart */}
        <Card variant="default" padding="lg">
          <View style={styles.chartHeader}>
            <Heading level={4}>Performance</Heading>
            <View style={styles.filterContainer}>
              {renderTimeFilter('7', '1W')}
              {renderTimeFilter('30', '1M')}
              {renderTimeFilter('90', '3M')}
              {renderTimeFilter('180', '6M')}
              {renderTimeFilter('365', '1Y')}
            </View>
          </View>

          {performanceLoading ? (
            <View style={styles.chartPlaceholder}>
              <Loading />
            </View>
          ) : chartData && chartData.length > 0 ? (
            <View style={styles.chartWrapper}>

              <LineChart
                data={chartData}
                width={screenWidth - 130}
                height={200}
                spacing={Math.max(40, (screenWidth - 90) / (chartData.length || 1))}
                initialSpacing={0}
                endSpacing={0}
                adjustToWidth={true}
                thickness={2.5}
                color="#22c55e"
                startFillColor="rgba(232, 250, 236, 0.9)"
                endFillColor="rgba(205, 252, 221, 0.3)"
                startOpacity={0.9}
                endOpacity={0.1}
                areaChart
                curved
                hideDataPoints={true}
                dataPointsHeight={6}
                dataPointsWidth={6}
                dataPointsColor="#22c55e"
                dataPointsRadius={3}
                textColor1="#6b7280"
                textFontSize={10}
                hideRules
                hideYAxisText={false}
                yAxisColor="#e5e7eb"
                yAxisThickness={0}
                xAxisColor="#e5e7eb"
                xAxisThickness={0}
                yAxisTextStyle={{
                  color: '#6b7280',
                  fontSize: 10,
                }}
                xAxisLabelTextStyle={{
                  color: '#6b7280',
                  fontSize: 9,
                  fontWeight: '500',
                  // marginLeft:30
                }}
                formatYLabel={(value) => {
                  const num = parseFloat(value);
                  if (num >= 1000000) return `₦${(num / 1000000).toFixed(1)}M`;
                  if (num >= 1000) return `₦${(num / 1000).toFixed(0)}k`;
                  return `₦${num.toFixed(0)}`;
                }}
                noOfSections={4}
                yAxisLabelWidth={50}
                // xAxisLabelTextsAreVertical={false}
                scrollToEnd={false}
                animateOnDataChange
                animationDuration={800}
                onDataChangeAnimationDuration={300}
                isAnimated
                backgroundColor="#ffffff"
              />
              {performanceData && performanceData.length > 0 && (
                <View style={styles.chartLegend}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
                    <Text variant="caption" color={colors.gray[600]}>
                      Latest: ₦{(performanceData[performanceData.length - 1]?.value || 0).toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.legendItem}>
                    <Ionicons name="trending-up" size={14} color={roiPercent >= 0 ? colors.success : colors.error} />
                    <Text variant="caption" color={roiPercent >= 0 ? colors.success : colors.error}>
                      {roiPercent >= 0 ? '+' : ''}{roiPercent.toFixed(2)}%
                    </Text>
                  </View>
                </View>
              )}
            </View>
          ) : (
            <View style={styles.chartPlaceholder}>
              <EmptyState
                icon="trending-up-outline"
                title="No Performance Data"
                description="Performance data will appear as your investment grows"
              />
            </View>
          )}
        </Card>

        {/* Investment Info */}
        <Card variant="default" padding="lg">
          <Heading level={4} style={styles.sectionTitle}>Investment Information</Heading>

          <View style={styles.infoRow}>
            <Text variant="body" color={colors.gray[600]}>Quantity</Text>
            <Text variant="body" weight="600" color={colors.gray[900]}>
              {investment.quantity || 0} {investment.product?.unitType || 'units'}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text variant="body" color={colors.gray[600]}>Unit Price</Text>
            <Text variant="body" weight="600" color={colors.gray[900]}>
              ₦{(investment.unitPrice || 0).toLocaleString()}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text variant="body" color={colors.gray[600]}>Current Unit Price</Text>
            <Text variant="body" weight="600" color={colors.gray[900]}>
              ₦{(investment.currentUnitPrice || 0).toLocaleString()}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text variant="body" color={colors.gray[600]}>Start Date</Text>
            <Text variant="body" weight="600" color={colors.gray[900]}>
              {new Date(investment.startDate).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text variant="body" color={colors.gray[600]}>End Date</Text>
            <Text variant="body" weight="600" color={colors.gray[900]}>
              {new Date(investment.endDate).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text variant="body" color={colors.gray[600]}>Category</Text>
            <Text variant="body" weight="600" color={colors.gray[900]}>
              {investment.product?.category || 'N/A'}
            </Text>
          </View>
        </Card>
      </View>

      {/* PIN Modal */}
      <Modal
        visible={showPinModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPinModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Heading level={3}>Confirm Withdrawal</Heading>
              <TouchableOpacity onPress={() => { setShowPinModal(false); setPin(''); }}>
                <Ionicons name="close" size={24} color={colors.gray[600]} />
              </TouchableOpacity>
            </View>

            <Text variant="body" color={colors.gray[600]} style={{ marginBottom: spacing.lg }}>
              Enter your 6-digit transaction PIN to withdraw this investment to your wallet.
            </Text>

            <View style={styles.pinInputContainer}>
              <Text variant="label" color={colors.gray[700]} style={{ marginBottom: spacing.sm }}>
                Transaction PIN
              </Text>
              <TextInput
                style={styles.pinInput}
                value={pin}
                onChangeText={setPin}
                placeholder="••••••"
                keyboardType="number-pad"
                maxLength={6}
                secureTextEntry
                autoFocus
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonSecondary]}
                onPress={() => { setShowPinModal(false); setPin(''); }}
              >
                <Text variant="body" weight="600" color={colors.gray[700]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonPrimary]}
                onPress={confirmWithdraw}
                disabled={pin.length !== 6 || isWithdrawing}
              >
                <Text variant="body" weight="600" color={colors.white}>
                  {isWithdrawing ? 'Processing...' : 'Confirm'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    padding: spacing.md,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  productName: {
    marginBottom: spacing.md,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  metricItem: {
    flex: 1,
    minWidth: '45%',
    gap: spacing.xs,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  filterButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 12,
    backgroundColor: colors.gray[100],
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
  },
  chartWrapper: {
    marginVertical: spacing.sm,
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  chartContainer: {
    marginVertical: spacing.sm,
  },
  chartPlaceholder: {
    height: 250,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  withdrawButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    padding: spacing.lg,
    alignItems: 'center',
    elevation: 2,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  withdrawButtonDisabled: {
    backgroundColor: colors.gray[200],
    elevation: 0,
    shadowOpacity: 0,
  },
  withdrawButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: spacing.xl,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  pinInputContainer: {
    marginBottom: spacing.xl,
  },
  pinInput: {
    borderWidth: 1,
    borderColor: colors.gray[300],
    borderRadius: 8,
    padding: spacing.md,
    fontSize: 18,
    fontFamily: 'DMSans-Medium',
    textAlign: 'center',
    letterSpacing: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  modalButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonSecondary: {
    backgroundColor: colors.gray[100],
  },
  modalButtonPrimary: {
    backgroundColor: colors.primary,
  },
});

export default InvestmentDetailsScreen;
