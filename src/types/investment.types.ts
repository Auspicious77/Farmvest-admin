import { Product, PriceData } from './product.types';

export interface Investment {
  _id: string;
  user: string;
  product: Product;
  
  // Quantity-based investment
  quantity: number;
  unitPrice: number;
  unitType?: string; // e.g., 'gallon', 'kilogram', 'unit'
  currentUnitPrice: number;
  totalInvestment: number;
  currentValue: number;
  roiPercentage: number;
  roiEarned: number;
  
  startDate: string;
  endDate: string;
  duration: number; // in days
  
  status: 'active' | 'completed' | 'withdrawn';
  completedAt?: string;
  
  // Performance tracking (price snapshots for candlestick charts)
  priceSnapshots: PriceSnapshot[];
  
  // Transaction reference
  transactionRef?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface PriceSnapshot {
  date: string;
  price: number;
  value: number;
  percentageChange: number;
}

export interface InvestmentSummary {
  totalInvested: number;
  totalCurrentValue: number;
  totalROIEarned: number;
  totalROIPercentage: number;
  activeInvestments: number;
  completedInvestments: number;
  totalInvestments: number;
}

export interface InvestmentsByCategory {
  [category: string]: {
    count: number;
    totalInvestment: number;
    currentValue: number;
  };
}

export interface UpcomingMaturity {
  id: string;
  product: Product;
  quantity: number;
  totalInvestment: number;
  currentValue: number;
  endDate: string;
  daysRemaining: number;
}

export interface CreateInvestmentData {
  productId: string;
  quantity: number;
  pin: string;
  duration?: number; // Optional: in months, defaults to product duration if not provided
}

export interface InvestmentsState {
  investments: Investment[];
  activeInvestments: Investment[];
  completedInvestments: Investment[];
  currentInvestment: Investment | null;
  summary: InvestmentSummary | null;
  categoryBreakdown: InvestmentsByCategory | null;
  upcomingMaturities: UpcomingMaturity[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
