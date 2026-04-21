import React from 'react';
import { 
  View, 
  StyleSheet, 
  ScrollView, 
  Image, 
  TouchableOpacity,
  Dimensions,
  Animated 
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { HomeStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';
import { Screen, Heading, Text, Card, Button, Badge, Divider, Loading } from '@/components';
import { useGetProductQuery } from '@/store/api/productsApi';

const { width } = Dimensions.get('window');

type ProductDetailsNavigationProp = StackNavigationProp<HomeStackParamList, 'ProductDetails'>;
type ProductDetailsRouteProp = RouteProp<HomeStackParamList, 'ProductDetails'>;

const ProductDetailsScreen: React.FC = () => {
  const navigation = useNavigation<ProductDetailsNavigationProp>();
  const route = useRoute<ProductDetailsRouteProp>();
  const { productId } = route.params;

  const { data: response, isLoading, error } = useGetProductQuery(productId);
  
  // FIX: Extract product data from nested response structure
  const product = (response as any)?.data || response;

  console.log('📦 Product data:', {
    response,
    product,
    hasData: !!product,
    productId
  });

  // Scroll animation
  const scrollY = new Animated.Value(0);
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 200],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  if (isLoading) {
    return (
      <Screen>
        <View style={styles.loadingContainer}>
          <Loading size="large" />
          <Text style={styles.loadingText}>Loading investment details...</Text>
        </View>
      </Screen>
    );
  }

  if (error || !product) {
    console.log('❌ Error or no product:', { error, product, response });
    return (
      <Screen safeArea>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={80} color={colors.error} />
          <Heading level={3} align="center" style={styles.errorTitle}>
            Product Not Found
          </Heading>
          <Text align="center" color={colors.gray[600]}>
            We couldn't find the investment product you're looking for.
          </Text>
          <View style={styles.errorButtons}>
            <Button 
              title="Go Back" 
              variant="outline" 
              onPress={() => navigation.goBack()} 
            />
            <Button 
              title="Browse Investments" 
              onPress={() => navigation.navigate('Marketplace' as never)} 
            />
          </View>
        </View>
      </Screen>
    );
  }

  const getCategoryColor = (category: string) => {
    const categoryColors: Record<string, string> = {
      poultry: '#10B981',
      livestock: '#F59E0B',
      crops: '#8B5CF6',
      aquaculture: '#06B6D4',
    };
    return categoryColors[category.toLowerCase()] || colors.primary;
  };

  const getRiskColor = (riskLevel: string) => {
    const riskColors: Record<string, string> = {
      low: colors.success,
      medium: colors.warning,
      high: colors.error,
    };
    return riskColors[riskLevel.toLowerCase()] || colors.gray[600];
  };

  const calculateProgress = () => {
    const progress = ((product.investorsCount || 0) / product.maxInvestors) * 100;
    return Math.min(progress, 100);
  };

  const formatCurrency = (amount: number) => {
    return `₦${amount?.toLocaleString() || '0'}`;
  };

  // Safely access nested properties
  const roiRange = product.roiRange || { min: 0, max: 0 };
  const performanceHistory = product.priceHistory || [];

  return (
    <>
      <Animated.ScrollView 
        style={styles.container}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          {product?.imageUrl ? (
            <Image source={{ uri: product.imageUrl }} style={styles.heroImage} />
          ) : (
            <View style={[styles.heroImage, styles.heroImagePlaceholder]}>
              <Ionicons name="business" size={60} color={colors.gray[400]} />
            </View>
          )}
          
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.8)']}
            style={styles.heroGradient}
          />
          
          <View style={styles.heroContent}>
            <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(product.category) }]}>
              <Text variant="caption" weight="600" color={colors.white}>
                {product.category}
              </Text>
            </View>
            <Heading level={1} style={styles.heroTitle}>
              {product.name}
            </Heading>
            <View style={styles.statusBadge}>
              <Ionicons
                name={product.status === 'open' ? 'checkmark-circle' : 'close-circle'}
                size={16}
                color={product.status === 'open' ? colors.success : colors.error}
              />
              <Text 
                style={styles.statusText} 
                color={product.status === 'open' ? colors.success : colors.error}
              >
                {product.status === 'open' ? 'Open for Investment' : 'Closed'}
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Stats */}
        <View style={styles.quickStats}>
          <Card variant="default" style={styles.statsCard}>
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Ionicons name="trending-up" size={20} color={colors.success} />
                <Text style={styles.statValue}>
                  {roiRange.min}% - {roiRange.max}%
                </Text>
                <Text variant="caption" color={colors.gray[600]}>
                  Expected ROI
                </Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statItem}>
                <Ionicons name="calendar-outline" size={20} color={colors.primary} />
                <Text style={styles.statValue}>{product.duration} months</Text>
                <Text variant="caption" color={colors.gray[600]}>
                  Duration
                </Text>
              </View>

              <View style={styles.statDivider} />

              <View style={styles.statItem}>
                <Ionicons name="shield-checkmark" size={20} color={getRiskColor(product.riskLevel)} />
                <Text style={styles.statValue} color={getRiskColor(product.riskLevel)}>
                  {product.riskLevel}
                </Text>
                <Text variant="caption" color={colors.gray[600]}>
                  Risk Level
                </Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Rest of your component remains the same... */}
        {/* Investment Progress */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Heading level={4}>Investment Progress</Heading>
            <Text variant="label" color={colors.primary}>
              {product.investorsCount || 0} / {product.maxInvestors} investors
            </Text>
          </View>
          <Card variant="outlined" padding="md">
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View 
                  style={[
                    styles.progressFill,
                    { width: `${calculateProgress()}%`, backgroundColor: colors.primary }
                  ]} 
                />
              </View>
              <View style={styles.progressStats}>
                <Text variant="caption" color={colors.gray[600]}>
                  {Math.round(calculateProgress())}% filled
                </Text>
                <Text variant="caption" color={colors.gray[600]}>
                  {product.maxInvestors - (product.investorsCount || 0)} slots remaining
                </Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Investment Range */}
        <View style={styles.section}>
          <Heading level={4}>Investment Amount</Heading>
          <Card variant="outlined" padding="md">
            <View style={styles.investmentRange}>
              <View style={styles.rangeItem}>
                <Ionicons name="arrow-down-circle" size={20} color={colors.success} />
                <View style={styles.rangeContent}>
                  <Text variant="caption" color={colors.gray[600]}>Minimum</Text>
                  <Text variant="label" weight="700" style={styles.rangeAmount}>
                    {formatCurrency(product.minInvestment)}
                  </Text>
                </View>
              </View>
              
              <View style={styles.rangeDivider} />
              
              <View style={styles.rangeItem}>
                <Ionicons name="arrow-up-circle" size={20} color={colors.warning} />
                <View style={styles.rangeContent}>
                  <Text variant="caption" color={colors.gray[600]}>Maximum</Text>
                  <Text variant="label" weight="700" style={styles.rangeAmount}>
                    {formatCurrency(product.maxInvestment)}
                  </Text>
                </View>
              </View>
            </View>

            {/* Price Information */}
            <View style={{ marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.gray[200] }}>
              <View style={styles.investmentRange}>
                <View style={styles.rangeItem}>
                  <Ionicons name="cash" size={20} color={colors.primary} />
                  <View style={styles.rangeContent}>
                    <Text variant="caption" color={colors.gray[600]}>Current Price (Entry)</Text>
                    <Text variant="label" weight="700" style={styles.rangeAmount}>
                      {formatCurrency(product.currentPrice && product.currentPrice > 0 ? product.currentPrice : product.unitPrice)}<Text variant="label">/unit</Text>
                    </Text>
                    {product.currentPrice && product.currentPrice > product.unitPrice && (
                      <Text variant="caption" color={colors.success}>
                        +{(((product.currentPrice - product.unitPrice) / product.unitPrice) * 100).toFixed(1)}% from base
                      </Text>
                    )}
                  </View>
                </View>
                
                <View style={styles.rangeDivider} />
                
                <View style={styles.rangeItem}>
                  <Ionicons name="pricetag" size={20} color={colors.gray[600]} />
                  <View style={styles.rangeContent}>
                    <Text variant="caption" color={colors.gray[600]}>Base Price</Text>
                    <Text variant="label" weight="700" style={styles.rangeAmount}>
                      {formatCurrency(product.unitPrice)}<Text variant="label">/unit</Text>
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </Card>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Heading level={4}>About This Investment</Heading>
          <Card variant="outlined" padding="md">
            <Text variant="body" color={colors.gray[700]} style={{ lineHeight: 24 }}>
              {product.description}
            </Text>
          </Card>
        </View>

        {/* Spacer for bottom button */}
        <View style={styles.spacer} />
      </Animated.ScrollView>

      {/* Fixed CTA */}
      {product.status === 'open' && (
        <View style={styles.footer}>
          <Card variant="default" style={styles.footerCard}>
            <View style={styles.footerContent}>
              <View style={styles.footerInfo}>
                <Text variant="caption" color={colors.gray[600]}>
                  Ready to invest?
                </Text>
                <Text variant="label" weight="700">
                  Start from {formatCurrency((product.minQuantity || 0) * ((product.currentPrice && product.currentPrice > 0 ? product.currentPrice : product.unitPrice) || 0))}
                </Text>
              </View>
              <View style={styles.footerButtons}>
                <Button
                  title="Performance"
                  variant="outline"
                  icon="trending-up-outline"
                  onPress={() => navigation.navigate('ProductPerformance', { 
                    productId: product._id
                  })}
                  style={styles.performanceButton}
                />
                <Button
                  title="Invest Now"
                  variant="primary"
                  icon="arrow-forward"
                  iconPosition="right"
                  onPress={() => navigation.navigate('CreateInvestment', { 
                    productId: product._id,
                    productName: product.name
                  })}
                  style={styles.investButton}
                />
              </View>
            </View>
          </Card>
        </View>
      )}
        </>
  );

};

// Your styles remain the same...
const styles = StyleSheet.create({
  // ... keep all your existing styles
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loadingText: {
    marginTop: spacing.md,
    color: colors.gray[600],
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.lg,
  },
  errorTitle: {
    marginBottom: spacing.xs,
  },
  errorButtons: {
    gap: spacing.md,
    width: '100%',
    marginTop: spacing.lg,
  },
  animatedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 100,
    backgroundColor: colors.primary,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 1000,
  },
  headerBackButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: colors.white,
    fontSize: 16,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: spacing.md,
  },
  headerShareButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroSection: {
    height: 300,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroImagePlaceholder: {
    backgroundColor: colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 150,
  },
  heroContent: {
    position: 'absolute',
    bottom: spacing.xl,
    left: spacing.lg,
    right: spacing.lg,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  heroTitle: {
    color: colors.white,
    marginBottom: spacing.sm,
  },
  statusBadge: {
     marginBottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  statusText: {
   
    fontSize: 14,
    fontWeight: '600',
  },
  quickStats: {
    marginTop: -40,
    paddingHorizontal: spacing.lg,
    zIndex: 10,
  },
  statsCard: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    padding: spacing.sm,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    marginVertical: spacing.xs,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.gray[200],
  },
  section: {
    padding: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  progressContainer: {
    gap: spacing.md,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.gray[200],
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  investmentRange: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rangeItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  rangeContent: {
    flex: 1,
  },
  rangeAmount: {
    fontSize: 16,
  },
  rangeDivider: {
    width: 1,
    height: 40,
    backgroundColor: colors.gray[200],
    marginHorizontal: spacing.lg,
  },
  detailsList: {
    gap: spacing.md,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  detailContent: {
    flex: 1,
  },
  detailDivider: {
    height: 1,
    backgroundColor: colors.gray[200],
  },
  spacer: {
    height: 120,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },
  footerCard: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  footerContent: {
    gap: spacing.md,
  },
  footerInfo: {
    marginBottom: spacing.xs,
  },
  footerButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  performanceButton: {
    flex: 1,
    minWidth: 0,
  },
  investButton: {
    flex: 1.5,
    minWidth: 0,
  },
});

export default ProductDetailsScreen;