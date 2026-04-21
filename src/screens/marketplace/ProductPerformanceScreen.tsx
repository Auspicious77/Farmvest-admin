import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { MarketplaceStackParamList } from '@/navigation/types';
import { Screen, Heading, Text, Card, Badge, Loading, EmptyState } from '@/components';
import { spacing } from '@/theme/spacing';
import { colors } from '@/theme/colors';
import { useGetProductQuery, useGetProductPerformanceQuery } from '@/store/api/productsApi';
import { LineChart } from 'react-native-gifted-charts';

type ProductPerformanceNavigationProp = StackNavigationProp<MarketplaceStackParamList, 'ProductPerformance'>;
type ProductPerformanceRouteProp = RouteProp<MarketplaceStackParamList, 'ProductPerformance'>;

type TimeFilter = '7' | '30' | '90' | '180' | '365';

const ProductPerformanceScreen: React.FC = () => {
  const navigation = useNavigation<ProductPerformanceNavigationProp>();
  const route = useRoute<ProductPerformanceRouteProp>();
  const { productId } = route.params;
  
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('30');
  
  const { data: productResponse, isLoading: productLoading } = useGetProductQuery(productId);
  const { data: performanceData, isLoading: performanceLoading } = useGetProductPerformanceQuery(
    { productId, days: parseInt(timeFilter) }
  );

  // Extract product from nested response structure
  const product = (productResponse as any)?.data || productResponse;

  if (productLoading) {
    return <Loading />;
  }

  if (!product) {
    return (
      <Screen safeArea>
        <View style={styles.container}>
          <EmptyState
            icon="alert-circle-outline"
            title="Product Not Found"
            description="This product could not be loaded"
          />
        </View>
      </Screen>
    );
  }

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

  // Transform performance data for chart
  const screenWidth = Dimensions.get('window').width;
  
  const chartData = React.useMemo(() => {
    if (!performanceData || performanceData.length === 0) {
      return [];
    }

    // Ensure we have valid data
    const validData = performanceData.filter(point => point.price && point.price > 0);
    
    if (validData.length === 0) {
      return [];
    }

    // Transform to gifted-charts format
    return validData.map((point, index) => {
      let dateLabel = '';
      if (point.dateLabel) {
        dateLabel = point.dateLabel;
      } else if (point.date) {
        const d = new Date(point.date);
        dateLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }

      return {
        value: point.price || 0,
        label: dateLabel,
        dataPointText: '',
      };
    });
  }, [performanceData]);

  const priceChange = product.unitPrice && product.currentPrice
    ? ((product.currentPrice - product.unitPrice) / product.unitPrice) * 100
    : 0;

  return (
  
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          {/* Header */}
 
          {/* Product Summary */}
          <Card variant="default" padding="lg">
            <Heading level={4} color={colors.gray[900]}>
              {product.name || 'Product'}
            </Heading>
            <Text variant="body" color={colors.gray[600]} style={styles.category}>
              {product.category ? product.category.charAt(0).toUpperCase() + product.category.slice(1) : 'N/A'}
            </Text>

            {/* Price Metrics */}
            <View style={styles.metricsGrid}>
              <View style={styles.metricItem}>
                <Text variant="caption" color={colors.gray[600]}>Base Unit Price</Text>
                <Text variant="body" weight="600" color={colors.gray[900]}>
                  ₦{(product.unitPrice || 0).toLocaleString()}
                </Text>
                <Text variant="caption" color={colors.gray[500]}>
                  per {product.unitType || 'unit'}
                </Text>
              </View>
              
              <View style={styles.metricItem}>
                <Text variant="caption" color={colors.gray[600]}>Current Price</Text>
                <Text variant="body" weight="600" color={colors.success}>
                  ₦{(product.currentPrice || 0).toLocaleString()}
                </Text>
                <Text variant="caption" color={colors.gray[500]}>
                  per {product.unitType || 'unit'}
                </Text>
              </View>
              
              <View style={styles.metricItem}>
                <Text variant="caption" color={colors.gray[600]}>Price Change</Text>
                <Text 
                  variant="body" 
                  weight="600" 
                  color={priceChange >= 0 ? colors.success : colors.error}
                >
                  {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                </Text>
                <Text variant="caption" color={colors.gray[500]}>
                  from base
                </Text>
              </View>
            </View>
          </Card>

          {/* Performance Chart */}
          <Card variant="default" padding="lg">
            <View style={styles.chartHeader}>
              <Heading level={4}>Price History</Heading>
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
              <View style={styles.chartContainer}>
                  <LineChart
                                  data={chartData}
                                  width={screenWidth - 130}
                                  height={200}
                                  spacing={Math.max(40, (screenWidth - 120) / (chartData.length || 1))}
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
                {/* <LineChart
                  data={chartData}
                  width={screenWidth - 80}
                  height={260}
                  areaChart
                  curved
                  thickness={2.5}
                        color="#22c55e"
             startFillColor="rgba(216, 246, 223, 0.9)"
                  endFillColor="rgba(205, 252, 221, 0.3)"
                  startOpacity={0.9}
                  endOpacity={0.1}
                  initialSpacing={0}
                  endSpacing={20}
                  spacing={chartData.length > 1 ? (screenWidth - 140) / (chartData.length - 1) : 50}
                  hideDataPoints={false}
                  dataPointsColor="#22c55e"
                  dataPointsRadius={4}
                  hideRules={false}
                  rulesColor={colors.gray[200]}
                  rulesType="solid"
                  yAxisColor={colors.gray[300]}
                  xAxisColor={colors.gray[300]}
                  yAxisThickness={1}
                  xAxisThickness={1}
                  yAxisTextStyle={{ color: colors.gray[600], fontSize: 11 }}
                  xAxisLabelTextStyle={{ color: colors.gray[600], fontSize: 10 }}
                  yAxisLabelPrefix="₦"
                  noOfSections={4}
                  maxValue={chartData.length > 0 ? Math.max(...chartData.map(d => d.value)) * 1.1 : 100}
                  yAxisLabelWidth={50}
                  adjustToWidth={true}
                  hideYAxisText={false}
                  hideOrigin={false}
                  animateOnDataChange
                  animationDuration={800}
                  onDataChangeAnimationDuration={300}
                  isAnimated
                /> */}
                {performanceData && performanceData.length > 0 && (
                  <View style={styles.chartLegend}>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: colors.success }]} />
                      <Text variant="caption" color={colors.gray[600]}>
                        Latest: ₦{(performanceData[performanceData.length - 1]?.price || 0).toLocaleString()}/{product.unitType || 'unit'}
                      </Text>
                    </View>
                    <View style={styles.legendItem}>
                      <Ionicons name="trending-up" size={14} color={priceChange >= 0 ? colors.success : colors.error} />
                      <Text variant="caption" color={priceChange >= 0 ? colors.success : colors.error}>
                        {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)}%
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.chartPlaceholder}>
                <EmptyState
                  icon="trending-up-outline"
                  title="No Price Data"
                  description="Price history will appear as the admin updates market prices"
                />
              </View>
            )}
          </Card>

          {/* Price Updates History */}
          {performanceData && performanceData.length > 0 && (
            <Card variant="default" padding="lg">
              <Heading level={4} style={styles.sectionTitle}>Recent Price Updates</Heading>
              {[...performanceData].reverse().slice(0, 10).map((update, index) => {
                const updateDate = new Date(update.date);
                const now = new Date();
                const isToday = updateDate.toDateString() === now.toDateString();
                const yesterday = new Date(now);
                yesterday.setDate(yesterday.getDate() - 1);
                const isYesterday = updateDate.toDateString() === yesterday.toDateString();
                
                // Format time
                const hours = updateDate.getHours();
                const minutes = updateDate.getMinutes();
                const ampm = hours >= 12 ? 'PM' : 'AM';
                const displayHours = hours % 12 || 12;
                const timeString = `${displayHours}:${minutes.toString().padStart(2, '0')}${ampm}`;
                
                // Format date
                let dateString;
                if (isToday) {
                  dateString = `Today at ${timeString}`;
                } else if (isYesterday) {
                  dateString = `Yesterday at ${timeString}`;
                } else {
                  // Format as "Dec 20th, 2025"
                  const day = updateDate.getDate();
                  const suffix = day === 1 || day === 21 || day === 31 ? 'st' 
                    : day === 2 || day === 22 ? 'nd' 
                    : day === 3 || day === 23 ? 'rd' 
                    : 'th';
                  const month = updateDate.toLocaleDateString('en-US', { month: 'short' });
                  const year = updateDate.getFullYear();
                  dateString = `${month} ${day}${suffix}, ${year}`;
                }

                return (
                  <View key={index} style={styles.updateRow}>
                    <View style={styles.updateLeft}>
                      <Text variant="body" weight="600" color={colors.gray[900]}>
                        ₦{(update.price || 0).toLocaleString()}
                      </Text>
                      <Text variant="caption" color={colors.gray[500]}>
                        {dateString}
                      </Text>
                    </View>
                    <Badge
                      text={`${update.percentageChange >= 0 ? '+' : ''}${(update.percentageChange || 0).toFixed(2)}%`}
                      variant={update.percentageChange >= 0 ? 'success' : 'error'}
                    />
                  </View>
                );
              })}
            </Card>
          )}
        </View>
      </ScrollView>
  
  );
};

const styles = StyleSheet.create({
  scrollView: {
    // flex: 1,
  },
  container: {
    flex: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  category: {
    marginTop: spacing.xs,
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
    minWidth: '30%',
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
  chartPlaceholder: {
    height: 250,

    justifyContent: 'center',
    alignItems: 'center',
  },
  chartContainer: {
    marginVertical: spacing.sm,
    paddingVertical: spacing.md,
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
  updateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.gray[100],
  },
  updateLeft: {
    gap: spacing.xs,
  },
});

export default ProductPerformanceScreen;
