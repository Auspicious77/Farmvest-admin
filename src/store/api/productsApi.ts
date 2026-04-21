import { api } from '../services/api';
import { Product, ProductFilters } from '@/types/product.types';
import { ApiResponse, PaginatedResponse } from '@/types/common.types';

/**
 * Products API
 * RTK Query endpoints for product operations
 */

export const productsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Get All Products
    getProducts: builder.query<
      PaginatedResponse<Product>,
      {
        page?: number;
        limit?: number;
        category?: string;
        status?: string;
        minROI?: number;
        maxROI?: number;
        minDuration?: number;
        maxDuration?: number;
        minInvestment?: number;
        maxInvestment?: number;
        search?: string;
      }
    >({
      query: (params) => ({
        url: '/products',
        params,
      }),
      providesTags: ['Products'],
    }),

    // Get Product by ID
    getProduct: builder.query<Product, string>({
      query: (id) => `/products/${id}`,
      transformResponse: (response: ApiResponse<{ product: Product }>) => {
       console.log('responsessnsnsnsns sjsjsjsj', response?.data)
       return response.data},
      providesTags: (result, error, id) => [{ type: 'Products', id }],
    }),

    // Get Featured Products
    getFeaturedProducts: builder.query<Product[], void>({
      query: () => '/products/featured',
      transformResponse: (response: ApiResponse<{ products: Product[] }>) =>
        response.data!.products,
      providesTags: ['Products'],
    }),

    // Get Recommended Products
    getRecommendedProducts: builder.query<Product[], void>({
      query: () => '/products/recommendations',
      transformResponse: (response: ApiResponse<{ products: Product[] }>) =>
        response.data!.products,
      providesTags: ['Products'],
    }),

    // Get Products by Category
    getProductsByCategory: builder.query<Product[], string>({
      query: (category) => `/products/category/${category}`,
      transformResponse: (response: ApiResponse<{ products: Product[] }>) =>
        response.data!.products,
      providesTags: ['Products'],
    }),

    // Get Product Performance History
    getProductPerformance: builder.query<
      Array<{ date: string; dateLabel: string; price: number; percentageChange: number }>,
      { productId: string; days?: number }
    >({
      query: ({ productId, days = 30 }) => `/products/${productId}/performance?days=${days}`,
      transformResponse: (response: ApiResponse<Array<{ date: string; dateLabel: string; price: number; percentageChange: number }>>) => 
        response.data || [],
    }),

    // Get Product Categories
    getCategories: builder.query<Array<{ name: string; count: number }>, void>({
      query: () => '/products/categories',
      transformResponse: (
        response: ApiResponse<{ categories: Array<{ name: string; count: number }> }>
      ) => response.data!.categories,
    }),

    // Search Products
    searchProducts: builder.query<Product[], string>({
      query: (searchTerm) => `/products/search?q=${encodeURIComponent(searchTerm)}`,
      transformResponse: (response: ApiResponse<{ products: Product[] }>) =>
        response.data!.products,
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetProductsQuery,
  useLazyGetProductsQuery,
  useGetProductQuery,
  useLazyGetProductQuery,
  useGetFeaturedProductsQuery,
  useGetRecommendedProductsQuery,
  useGetProductsByCategoryQuery,
  useGetProductPerformanceQuery,
  useLazyGetProductPerformanceQuery,
  useGetCategoriesQuery,
  useSearchProductsQuery,
  useLazySearchProductsQuery,
} = productsApi;
