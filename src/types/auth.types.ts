export interface User {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  profilePicture?: string;
  address?: string;
  
  // KYC
  kycStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  walletTier: 'basic' | 'verified';
  bvnVerified: boolean;
  ninVerified: boolean;
  
  // Security
  transactionPinSet: boolean;
  twoFactorEnabled: boolean;
  biometricEnabled: boolean;
  
  // Status
  isEmailVerified: boolean;
  isActive: boolean;
  
  // Metadata
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  biometricEnabled: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface RegisterResponse {
  userId: string;
  email: string;
}

export interface VerifyEmailData {
  email: string;
  otp: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token?: string;
  email: string;
  otp: string;
  newPassword: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}
