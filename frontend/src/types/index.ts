export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: {
    currency: string;
    defaultCategory: string;
    notifications: {
      email: boolean;
      push: boolean;
      budgetAlerts: boolean;
    };
  };
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  _id: string;
  userId: string;
  amount: number;
  description: string;
  category: string;
  subcategory?: string;
  date: string;
  paymentMethod: 'cash' | 'credit_card' | 'debit_card' | 'bank_transfer' | 'digital_wallet' | 'other';
  tags: string[];
  receipt?: {
    url: string;
    filename: string;
  };
  location?: {
    name: string;
    address: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  isRecurring: boolean;
  recurringPattern?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number;
    endDate?: string;
  };
  aiGenerated: {
    category: boolean;
    subcategory: boolean;
    confidence: number;
  };
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExpenseStats {
  overview: {
    totalAmount: number;
    totalExpenses: number;
    avgExpense: number;
    maxExpense: number;
    minExpense: number;
  };
  categoryBreakdown: {
    _id: string;
    totalAmount: number;
    count: number;
    avgAmount: number;
  }[];
  monthlyTrends: {
    _id: {
      year: number;
      month: number;
    };
    totalAmount: number;
    count: number;
  }[];
}

export interface UserStats {
  period: {
    days: number;
    startDate: string;
    endDate: string;
  };
  overview: {
    totalExpenses: number;
    totalAmount: number;
    avgExpense: number;
    spendingChange: number;
  };
  topCategories: {
    category: string;
    amount: number;
    count: number;
    percentage: number;
  }[];
  spendingTrend: {
    date: string;
    amount: number;
  }[];
  paymentMethodBreakdown: {
    method: string;
    amount: number;
    percentage: number;
  }[];
  insights: string[];
  aiStats: {
    categorizedByAI: number;
    avgConfidence: number;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Array<{
    field?: string;
    message: string;
  }>;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ExpenseFilters {
  page?: number;
  limit?: number;
  category?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export const EXPENSE_CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Travel',
  'Business',
  'Personal Care',
  'Gifts & Donations',
  'Investments',
  'Insurance',
  'Taxes',
  'Other',
] as const;

export const PAYMENT_METHODS = [
  'cash',
  'credit_card',
  'debit_card',
  'bank_transfer',
  'digital_wallet',
  'other',
] as const;

export const CURRENCIES = [
  'INR',
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'CAD',
  'AUD',
] as const;

export type ExpenseCategory = typeof EXPENSE_CATEGORIES[number];
export type PaymentMethod = typeof PAYMENT_METHODS[number];
export type Currency = typeof CURRENCIES[number];
