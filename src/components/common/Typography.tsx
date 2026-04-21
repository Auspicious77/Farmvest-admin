import React from 'react';
import { Text as RNText, TextProps as RNTextProps, StyleSheet } from 'react-native';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

interface HeadingProps extends RNTextProps {
  level?: 1 | 2 | 3 | 4 | 5;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

export const Heading: React.FC<HeadingProps> = ({
  level = 1,
  color = colors.gray[900],
  align = 'left',
  style,
  children,
  ...props
}) => {
  const getFontSize = () => {
    switch (level) {
      case 1:
        return typography.fontSize['3xl'];
      case 2:
        return typography.fontSize['2xl'];
      case 3:
        return typography.fontSize.xl;
      case 4:
        return typography.fontSize.lg;
      case 5:
        return typography.fontSize.base;
      default:
        return typography.fontSize.xl;
    }
  };

  return (
    <RNText
      style={[
        styles.heading,
        {
          fontSize: getFontSize(),
          color,
          textAlign: align,
          fontFamily: typography.fontFamily.bold,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
};

interface TextProps extends RNTextProps {
  variant?: 'body' | 'caption' | 'label' | 'small';
  color?: string;
  align?: 'left' | 'center' | 'right';
  weight?: '400' | '500' | '600' | '700';
}

export const Text: React.FC<TextProps> = ({
  variant = 'body',
  color = colors.gray[700],
  align = 'left',
  weight = '400',
  style,
  children,
  ...props
}) => {
  const getFontSize = () => {
    switch (variant) {
      case 'body':
        return typography.fontSize.base;
      case 'caption':
        return typography.fontSize.sm;
      case 'label':
        return typography.fontSize.sm;
      case 'small':
        return typography.fontSize.xs;
      default:
        return typography.fontSize.base;
    }
  };

  const getFontFamily = () => {
    switch (weight) {
      case '400':
        return typography.fontFamily.regular;
      case '500':
        return typography.fontFamily.medium;
      case '600':
        return typography.fontFamily.semiBold;
      case '700':
        return typography.fontFamily.bold;
      default:
        return typography.fontFamily.regular;
    }
  };

  return (
    <RNText
      style={[
        styles.text,
        {
          fontSize: getFontSize(),
          color,
          textAlign: align,
          fontFamily: getFontFamily(),
        },
        variant === 'label' && styles.label,
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
};
const styles = StyleSheet.create({
  heading: {
    // fontWeight removed, using fontFamily instead
  },
  text: {
    // fontWeight removed, using fontFamily instead
  },
  label: {
    // fontWeight removed, using fontFamily instead
  },
});
