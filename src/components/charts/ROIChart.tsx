import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { VictoryPie, VictoryLabel } from 'victory-native';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Text, Card } from '@/components';

interface DataPoint {
  label: string;
  value: number;
  color?: string;
}

interface ROIChartProps {
  data: DataPoint[];
  title?: string;
  centerLabel?: string;
  centerValue?: string;
}

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHART_SIZE = SCREEN_WIDTH - spacing.lg * 4 - spacing.md * 2;

const defaultColors = [
  colors.primary,
  colors.success,
  colors.warning,
  colors.info,
  colors.secondary,
  '#9333ea',
  '#ec4899',
  '#14b8a6',
];

const ROIChart: React.FC<ROIChartProps> = ({
  data,
  title = 'Portfolio Distribution',
  centerLabel,
  centerValue,
}) => {
  // Transform data for Victory
  const chartData = data.map((point, index) => ({
    x: point.label,
    y: point.value,
    color: point.color || defaultColors[index % defaultColors.length],
  }));

  const total = data.reduce((sum, point) => sum + point.value, 0);

  return (
    <Card variant="default" padding="md">
      {title && (
        <Text variant="label" color={colors.gray[700]} style={styles.title}>
          {title}
        </Text>
      )}
      <View style={styles.chartContainer}>
        <VictoryPie
          data={chartData}
          width={CHART_SIZE}
          height={CHART_SIZE}
          innerRadius={CHART_SIZE / 3}
          colorScale={chartData.map(d => d.color)}
          labels={({ datum }) => `${((datum.y / total) * 100).toFixed(1)}%`}
          labelComponent={<VictoryLabel style={{ fontSize: 12, fill: colors.gray[700] }} />}
          style={{
            data: {
              fillOpacity: 1,
              stroke: colors.white,
              strokeWidth: 2,
            },
          }}
        />
        {(centerLabel || centerValue) && (
          <View style={styles.centerLabelContainer}>
            {centerLabel && (
              <Text variant="caption" color={colors.gray[600]} align="center">
                {centerLabel}
              </Text>
            )}
            {centerValue && (
              <Text variant="body" weight="700" color={colors.gray[900]} align="center" style={{ fontSize: 24 }}>
                {centerValue}
              </Text>
            )}
          </View>
        )}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        {data.map((point, index) => (
          <View key={index} style={styles.legendItem}>
            <View
              style={[
                styles.legendColor,
                { backgroundColor: point.color || defaultColors[index % defaultColors.length] },
              ]}
            />
            <Text variant="caption" color={colors.gray[700]} style={styles.legendLabel}>
              {point.label}
            </Text>
            <Text variant="caption" weight="600" color={colors.gray[900]}>
              ₦{point.value.toLocaleString()}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.sm,
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  centerLabelContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
  },
  legendLabel: {
    flex: 1,
  },
});

export default ROIChart;
