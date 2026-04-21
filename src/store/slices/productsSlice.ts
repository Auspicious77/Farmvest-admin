import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ProductsState, Product } from '@/types/product.types';

const initialState: ProductsState = {
  products: [],
  featuredProducts: [],
  recommendedProducts: [],
  currentProduct: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<Product[]>) => {
      state.products = action.payload;
    },
    setFeaturedProducts: (state, action: PayloadAction<Product[]>) => {
      state.featuredProducts = action.payload;
    },
    setRecommendedProducts: (state, action: PayloadAction<Product[]>) => {
      state.recommendedProducts = action.payload;
    },
    setCurrentProduct: (state, action: PayloadAction<Product | null>) => {
      state.currentProduct = action.payload;
    },
    updateProduct: (state, action: PayloadAction<Product>) => {
      const index = state.products.findIndex(p => p._id === action.payload._id);
      if (index !== -1) {
        state.products[index] = action.payload;
      }
      if (state.currentProduct?._id === action.payload._id) {
        state.currentProduct = action.payload;
      }
    },
    setPagination: (state, action: PayloadAction<ProductsState['pagination']>) => {
      state.pagination = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearProducts: (state) => {
      state.products = [];
      state.currentProduct = null;
      state.error = null;
    },
  },
});

export const {
  setProducts,
  setFeaturedProducts,
  setRecommendedProducts,
  setCurrentProduct,
  updateProduct,
  setPagination,
  setLoading,
  setError,
  clearProducts,
} = productsSlice.actions;

export default productsSlice.reducer;
