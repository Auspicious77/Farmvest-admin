// types/product.types.ts
export interface Product {
  _id: string;
  name: string;
  description: string;
  category: 'liquid' | 'solid' | 'livestock' | 'poultry';
  image?: string;
  imageUrl?: string;
  icon?: string;
  
  // Quantity-based Investment Details
  unitType: 'gallon' | 'bag' | 'unit';
  unitPrice: number;
  currentPrice: number;
  minQuantity: number;
  maxQuantity: number;
  roiRange: {
    min: number;
    max: number;
  };
  duration: number; // in months
  
  // Status
  status: 'open' | 'closed';
  totalInvested: number;
  investorsCount: number;
  maxInvestors: number;
  
  // Performance (price-based tracking)
  priceHistory: PriceData[];
  
  // Flags
  isFeatured: boolean;
  isRecommended: boolean;
  
  // Location
  farmLocation?: string;
  riskLevel: 'low' | 'medium' | 'high';
  
  createdAt: string;
  updatedAt: string;
}

export interface PriceData {
  date: string;
  price: number;
  percentageChange: number;
  notes?: string;
}

// Legacy type for backward compatibility
export interface PerformanceData {
  date: string;
  price: number;
  percentageChange: number;
  notes?: string;
}

export interface ProductFilters {
  category?: string;
  status?: string;
  search?: string;
  minQuantity?: number;
  maxQuantity?: number;
  sortBy?: 'price' | 'duration' | 'category';
}