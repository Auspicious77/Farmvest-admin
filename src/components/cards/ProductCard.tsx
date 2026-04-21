import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { spacing } from '@/theme/spacing';
import Card from '../common/Card';
import { Product } from '@/types/product.types';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
  variant?: 'default' | 'compact';
}

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  variant = 'default',
}) => {
  const isCompact = variant === 'compact';

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return colors.success;
      case 'closed':
        return colors.gray[400];
      case 'coming_soon':
        return colors.warning;
      default:
        return colors.gray[400];
    }
  };

  const getCategoryColor = (category: string) => {
    const categoryColors: Record<string, string> = {
      poultry: colors.categories.poultry,
      livestock: colors.categories.livestock,
      crops: colors.categories.solid,
      aquaculture: colors.categories.liquid,
    };
    return categoryColors[category.toLowerCase()] || colors.primary;
  };

  return (
    <Card
      onPress={onPress}
      variant="default"
      padding="md"
    >
      {/* Product Image */}
      {product.image && !isCompact && (
        <Image source={{ uri: product.image }} style={styles.image} />
      )}

      {/* Category Badge */}
      <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(product.category) }]}>
        <Text style={styles.categoryText}>{product.category}</Text>
      </View>

      {/* Product Name */}
      <Text style={styles.name} numberOfLines={isCompact ? 1 : 2}>
        {product.name}
      </Text>

      {/* Description */}
      {!isCompact && product.description && (
        <Text style={styles.description} numberOfLines={2}>
          {product.description}
        </Text>
      )}

      {/* ROI & Duration */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="trending-up" size={16} color={colors.success} />
          <Text style={styles.infoLabel}>ROI</Text>
          <Text style={styles.infoValue}>
            {product.roiRange.min}% - {product.roiRange.max}%
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.infoItem}>
          <Ionicons name="time-outline" size={16} color={colors.primary} />
          <Text style={styles.infoLabel}>Duration</Text>
          <Text style={styles.infoValue}>{product.duration} months</Text>
        </View>
      </View>

      {/* Unit Price */}
      <View style={styles.investmentRange}>
        <Text style={styles.rangeLabel}>Entry Price:</Text>
        <Text style={styles.rangeValue}>
          ₦{((product.currentPrice && product.currentPrice > 0 ? product.currentPrice : product.unitPrice) || 0)?.toLocaleString()} per {product.unitType || 'unit'}
        </Text>
        {product.currentPrice && product.currentPrice > product.unitPrice && (
          <Text style={styles.basePriceText}>
            Base: ₦{product.unitPrice?.toLocaleString()} (+{(((product.currentPrice - product.unitPrice) / product.unitPrice) * 100).toFixed(1)}%)
          </Text>
        )}
      </View>

      {/* Investment Range */}
      <View style={styles.investmentRange}>
        <Text style={styles.rangeLabel}>Investment Range:</Text>
        <Text style={styles.rangeValue}>
          ₦{(((product.currentPrice && product.currentPrice > 0 ? product.currentPrice : product.unitPrice) || 0) * (product.minQuantity || 0)).toLocaleString()} - ₦{(((product.currentPrice && product.currentPrice > 0 ? product.currentPrice : product.unitPrice) || 0) * (product.maxQuantity || 0)).toLocaleString()}
        </Text>
      </View>

      {/* Quantity Range */}
      <View style={styles.investmentRange}>
        <Text style={styles.rangeLabel}>Quantity Range:</Text>
        <Text style={styles.rangeValue}>
          {product.minQuantity || 0} - {product.maxQuantity || 0} {product.unitType || 'unit'}s
        </Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        {/* Status */}
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor(product.status) }]} />
          <Text style={[styles.statusText, { color: getStatusColor(product.status) }]}>
            {product.status === 'open' ? 'Open for Investment' : 'Closed'}
          </Text>
        </View>

        {/* Current Investors */}
        {product.investorsCount !== undefined && (
          <View style={styles.investorsContainer}>
            <Ionicons name="people" size={14} color={colors.gray[500]} />
            <Text style={styles.investorsText}>{product.investorsCount} investors</Text>
          </View>
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    marginBottom: spacing.md,
    backgroundColor: colors.gray[100],
  },
  categoryBadge: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs / 2,
    borderRadius: 4,
  },
  categoryText: {
    fontSize: typography.fontSize.xs,
    fontWeight: '600',
    color: '#FFFFFF',
    textTransform: 'capitalize',
  },
  name: {
    fontSize: typography.fontSize.lg,
    fontWeight: '700',
    color: colors.gray[900],
    marginBottom: spacing.xs,
  },
  description: {
    fontSize: typography.fontSize.sm,
    color: colors.gray[600],
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.gray[200],
    marginBottom: spacing.md,
  },
  infoItem: {
    flex: 1,
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 40,
    backgroundColor: colors.gray[200],
  },
  infoLabel: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
    marginTop: spacing.xs / 2,
  },
  infoValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: '700',
    color: colors.gray[900],
    marginTop: spacing.xs / 2,
  },
  investmentRange: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
    flexWrap: 'wrap',
  },
  rangeLabel: {
    fontSize: typography.fontSize.sm,
    color: colors.gray[600],
  },
  rangeValue: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
    color: colors.gray[900],
  },
  basePriceText: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
    marginLeft: spacing.xs,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  statusText: {
    fontSize: typography.fontSize.sm,
    fontWeight: '600',
  },
  investorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  investorsText: {
    fontSize: typography.fontSize.xs,
    color: colors.gray[500],
    marginLeft: spacing.xs / 2,
  },
});

export default ProductCard;
