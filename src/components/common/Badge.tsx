import React from 'react';
import { Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';

interface BadgeProps {
  text: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'small' | 'medium';
}

const Badge: React.FC<BadgeProps> = ({ text, variant = 'default', size = 'medium' }) => {
  const getVariantStyles = (): { container: ViewStyle; text: TextStyle } => {
    switch (variant) {
      case 'primary':
        return {
          container: { backgroundColor: `${colors.primary}20` },
          text: { color: colors.primary },
        };
      case 'success':
        return {
          container: { backgroundColor: `${colors.success}20` },
          text: { color: colors.success },
        };
      case 'warning':
        return {
          container: { backgroundColor: `${colors.warning}20` },
          text: { color: colors.warning },
        };
      case 'error':
        return {
          container: { backgroundColor: `${colors.error}20` },
          text: { color: colors.error },
        };
      case 'info':
        return {
          container: { backgroundColor: `${colors.info}20` },
          text: { color: colors.info },
        };
      default:
        return {
          container: { backgroundColor: colors.gray[100] },
          text: { color: colors.gray[700] },
        };
    }
  };

  const variantStyles = getVariantStyles();
  const isSmall = size === 'small';

  return (
    <Text
      style={[
        styles.badge,
        variantStyles.container,
        isSmall && styles.smallBadge,
        { color: variantStyles.text.color },
      ]}
    >
      {text}
    </Text>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: 12,
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
    textTransform: 'capitalize',
    alignSelf: 'flex-start',
  },
  smallBadge: {
    paddingHorizontal: spacing.xs,
    paddingVertical: 2,
    borderRadius: 8,
    fontSize: 10,
  },
});

export default Badge;
