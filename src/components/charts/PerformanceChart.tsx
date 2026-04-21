import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import { VictoryLine, VictoryChart, VictoryTheme, VictoryAxis, VictoryTooltip, VictoryVoronoiContainer } from 'victory-native';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Text, Card } from '@/components';

interface DataPoint {
  date: string;
  value: number;
}

interface PerformanceChartProps {
  data: DataPoint[];
  title?: string;
  valuePrefix?: string;
  height?: number;
}

const SCREEN_WIDTH = Dimensions.get('window').width;

const PerformanceChart: React.FC<PerformanceChartProps> = ({
  data,
  title = 'Performance',
  valuePrefix = '₦',
  height = 200,
}) => {
  // Transform data for Victory
  const chartData = data.map((point, index) => ({
    x: index,
    y: point.value,
    label: `${valuePrefix}${point.value.toLocaleString()}`,
    date: point.date,
  }));

  // Calculate min and max for Y-axis domain
  const values = data.map(d => d.value);
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const padding = (maxValue - minValue) * 0.1;

  return (
    <Card variant="default" padding="md">
      {title && (
        <Text variant="label" color={colors.gray[700]} style={styles.title}>
          {title}
        </Text>
      )}
      <VictoryChart
        width={SCREEN_WIDTH - spacing.lg * 4}
        height={height}
        theme={VictoryTheme.material}
        containerComponent={
          <VictoryVoronoiContainer
            labels={({ datum }) => `${datum.date}\n${datum.label}`}
            labelComponent={
              <VictoryTooltip
                style={{ fontSize: 10, fill: colors.gray[700] }}
                flyoutStyle={{
                  stroke: colors.primary,
                  strokeWidth: 1,
                  fill: colors.white,
                }}
                cornerRadius={4}
              />
            }
          />
        }
        padding={{ left: 50, right: 20, top: 20, bottom: 30 }}
      >
        <VictoryAxis
          style={{
            axis: { stroke: colors.gray[300] },
            tickLabels: { fontSize: 10, fill: colors.gray[600] },
            grid: { stroke: 'transparent' },
          }}
          tickFormat={(t) => {
            const dataPoint = data[t];
            return dataPoint ? new Date(dataPoint.date).toLocaleDateString('en-US', { month: 'short' }) : '';
          }}
        />
        <VictoryAxis
          dependentAxis
          style={{
            axis: { stroke: colors.gray[300] },
            tickLabels: { fontSize: 10, fill: colors.gray[600] },
            grid: { stroke: colors.gray[200], strokeDasharray: '3,3' },
          }}
          tickFormat={(t) => `${valuePrefix}${(t / 1000).toFixed(0)}k`}
          domain={[minValue - padding, maxValue + padding]}
        />
        <VictoryLine
          data={chartData}
          style={{
            data: {
              stroke: colors.primary,
              strokeWidth: 3,
            },
          }}
          interpolation="monotoneX"
        />
      </VictoryChart>
    </Card>
  );
};

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.sm,
  },
});

export default PerformanceChart;
