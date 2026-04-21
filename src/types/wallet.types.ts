export interface Wallet {
  _id: string;
  user: string;
  balance: number;
  virtualAccount: VirtualAccount | null;
  primaryAccount: BankAccount | null;
  totalFunded: number;
  totalWithdrawn: number;
  totalInvested: number;
  createdAt: string;
  updatedAt: string;
}

export interface VirtualAccount {
  accountNumber: string;
  accountName: string;
  bankName: string;
  provider: 'monnify' | 'flutterwave';
}

export interface BankAccount {
  accountNumber: string;
  accountName: string;
  bankCode: string;
  bankName: string;
}

export interface Transaction {
  _id: string;
  user: string;
  wallet: string;
  type: 'funding' | 'withdrawal' | 'investment' | 'roi_payout';
  amount: number;
  paymentMethod: 'bank_transfer' | 'paystack' | 'palmpay';
  paymentProvider: string;
  reference: string;
  status: 'pending' | 'successful' | 'failed' | 'cancelled';
  destinationAccount?: BankAccount;
  description: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface Bank {
  name: string;
  code: string;
  country: string;
}

export interface FundWalletData {
  amount: number;
  paymentMethod: 'bank_transfer' | 'paystack' | 'palmpay';
}

export interface WithdrawData {
  amount: number;
  pin: string;
}

export interface WalletState {
  wallet: Wallet | null;
  transactions: Transaction[];
  banks: BankAccount[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
