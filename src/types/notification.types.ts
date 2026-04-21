export type NotificationType = 
  | 'investment_created'
  | 'roi_payment'
  | 'maturity_reminder'
  | 'investment_matured'
  | 'wallet_funding'
  | 'wallet_withdrawal'
  | 'kyc_update'
  | 'promo'
  | 'system';

export interface Notification {
  _id: string;
  user: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>; // Additional data like investmentId, transactionId, etc.
  read: boolean;
  createdAt: string;
}

export interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface NotificationPreferences {
  email: {
    investment: boolean;
    wallet: boolean;
    kyc: boolean;
    promo: boolean;
  };
  push: {
    investment: boolean;
    wallet: boolean;
    kyc: boolean;
    promo: boolean;
  };
}
