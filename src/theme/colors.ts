export const colors = {
  // Primary colors (Brand)
  primary: '#223402', // Dark Forest Green
  primaryDark: '#1a2802',
  primaryLight: '#2d4503',
  
  // Secondary colors (Brand)
  secondary: '#C1FE00', // Bright Lime
  secondaryDark: '#a3d400',
  secondaryLight: '#d4ff33',
  
  // Accent colors for variety
  accent: {
    mint: '#7FE7CC', // Soft mint green
    coral: '#FF9B9B', // Soft coral
    sky: '#87CEEB', // Sky blue
    lavender: '#E6B3FF', // Soft lavender
    peach: '#FFCC99', // Soft peach
    sage: '#9DC88D', // Sage green
  },
  
  // Status colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  
  // Neutral colors
  white: '#FFFFFF',
  black: '#000000',
  gray: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
  
  // Background colors
  background: '#FFFFFF',
  backgroundSecondary: '#F9FAFB',
  backgroundTertiary: '#F3F4F6',
  
  // Text colors
  text: {
    primary: '#111827',
    secondary: '#6B7280',
    tertiary: '#9CA3AF',
    disabled: '#D1D5DB',
    inverse: '#FFFFFF',
  },
  
  // Border colors
  border: {
    light: '#F3F4F6',
    default: '#E5E7EB',
    dark: '#D1D5DB',
  },
  
  // Gradient colors
  gradients: {
    primary: ['#2d4503', '#3a5704', '#4a6b05'] as const, // Lighter, more visible
    secondary: ['#C1FE00', '#d4ff33', '#e0ff66'] as const,
    success: ['#4CAF50', '#66BB6A', '#81C784'] as const,
    sunset: ['#FF9B9B', '#FFCC99', '#FFE0B2'] as const,
    ocean: ['#87CEEB', '#7FE7CC', '#9DC88D'] as const,
  },
  
  // Chart colors
  chart: {
    positive: '#4CAF50',
    negative: '#F44336',
    neutral: '#6B7280',
    grid: '#E5E7EB',
  },
  
  // Product categories
  categories: {
    liquid: '#3B82F6',     // Blue for liquids (palm oil, etc)
    solid: '#10B981',      // Green for solids (grains, bags)
    livestock: '#8B5CF6',  // Purple for livestock (cattle, goats)
    poultry: '#F59E0B',    // Orange for poultry (chickens, eggs)
  },
};

export type Colors = typeof colors;
