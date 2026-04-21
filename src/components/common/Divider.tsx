import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

interface DividerProps {
  orientation?: 'horizontal' | 'vertical';
  spacing?: keyof typeof spacing;
  color?: string;
  thickness?: number;
}

const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  spacing: spacingKey = 'md',
  color = colors.gray[200],
  thickness = 1,
}) => {
  const spacingValue = spacing[spacingKey];

  const style: ViewStyle =
    orientation === 'horizontal'
      ? {
          height: thickness,
          width: '100%',
          backgroundColor: color,
          marginVertical: spacingValue,
        }
      : {
          width: thickness,
          height: '100%',
          backgroundColor: color,
          marginHorizontal: spacingValue,
        };

  return <View style={style} />;
};

export default Divider;
