import React, { useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { MarketplaceStackParamList } from '@/navigation/types';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { Screen, Heading, Input, Chip, ProductCard, EmptyState, Loading } from '@/components';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { Product } from '@/types/product.types';

type MarketplaceNavigationProp = StackNavigationProp<MarketplaceStackParamList, 'Marketplace'>;

const categories = ['All', 'Poultry', 'Livestock', 'Crops', 'Aquaculture'];

const MarketplaceScreen: React.FC = () => {
  const navigation = useNavigation<MarketplaceNavigationProp>();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: productsResponse, isLoading, refetch } = useGetProductsQuery({
    page: 1,
    limit: 50,
    status: 'open',
    category: selectedCategory !== 'All' ? selectedCategory.toLowerCase() : undefined,
  });

  const products = productsResponse?.data || [];

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderProduct = ({ item }: { item: Product }) => (
    <ProductCard
      product={item}
      onPress={() => navigation.navigate('ProductDetails', { productId: item._id })}
    />
  );

  return (
      <View style={styles.container}>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            leftIcon="search"
          />
        </View>

        {/* Category Filter */}
        <View style={styles.categoriesContainer}>
          <FlatList
            data={categories}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <View style={styles.categoryChip}>
                <Chip
                  label={item}
                  selected={selectedCategory === item}
                  onPress={() => setSelectedCategory(item)}
                  variant="outlined"
                />
              </View>
            )}
          />
        </View>

        {/* Products List */}
        {isLoading ? (
          <Loading />
        ) : filteredProducts.length > 0 ? (
          <FlatList
            data={filteredProducts}
            renderItem={renderProduct}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.productsList}
            showsVerticalScrollIndicator={false}
            refreshing={isLoading}
            onRefresh={refetch}
          />
        ) : (
          <EmptyState
            icon="basket-outline"
            title={searchQuery ? 'No Products Found' : 'No Products Available'}
            description={
              searchQuery
                ? 'Try adjusting your search or filters'
                : 'Check back soon for new investment opportunities'
            }
          />
        )}
      </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    marginBottom: spacing.md,
    
  },
  categoriesContainer: {
    marginBottom: spacing.lg,
    paddingLeft: spacing.lg,
  },
  categoryChip: {
    marginRight: spacing.sm,
  },
  productsList: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
});

export default MarketplaceScreen;
