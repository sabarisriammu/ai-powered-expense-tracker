import axios, { AxiosResponse } from 'axios';
import { ApiResponse, User, Expense, ExpenseStats, UserStats, ExpenseFilters } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5003/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: async (data: { name: string; email: string; password: string }): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response: AxiosResponse<ApiResponse<{ user: User; token: string }>> = await api.post('/auth/register', data);
    return response.data;
  },

  login: async (data: { email: string; password: string }): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response: AxiosResponse<ApiResponse<{ user: User; token: string }>> = await api.post('/auth/login', data);
    return response.data;
  },

  getMe: async (): Promise<ApiResponse<{ user: User }>> => {
    const response: AxiosResponse<ApiResponse<{ user: User }>> = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (data: Partial<User>): Promise<ApiResponse<{ user: User }>> => {
    const response: AxiosResponse<ApiResponse<{ user: User }>> = await api.put('/auth/profile', data);
    return response.data;
  },
};

// Expenses API
export const expensesAPI = {
  getExpenses: async (filters?: ExpenseFilters): Promise<ApiResponse<{ expenses: Expense[]; pagination: any }>> => {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params.append(key, value.toString());
        }
      });
    }
    const response: AxiosResponse<ApiResponse<{ expenses: Expense[]; pagination: any }>> = await api.get(`/expenses?${params}`);
    return response.data;
  },

  getExpense: async (id: string): Promise<ApiResponse<{ expense: Expense }>> => {
    const response: AxiosResponse<ApiResponse<{ expense: Expense }>> = await api.get(`/expenses/${id}`);
    return response.data;
  },

  createExpense: async (data: Partial<Expense>): Promise<ApiResponse<{ expense: Expense }>> => {
    const response: AxiosResponse<ApiResponse<{ expense: Expense }>> = await api.post('/expenses', data);
    return response.data;
  },

  updateExpense: async (id: string, data: Partial<Expense>): Promise<ApiResponse<{ expense: Expense }>> => {
    const response: AxiosResponse<ApiResponse<{ expense: Expense }>> = await api.put(`/expenses/${id}`, data);
    return response.data;
  },

  deleteExpense: async (id: string): Promise<ApiResponse> => {
    const response: AxiosResponse<ApiResponse> = await api.delete(`/expenses/${id}`);
    return response.data;
  },

  getStats: async (startDate?: string, endDate?: string): Promise<ApiResponse<ExpenseStats>> => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const response: AxiosResponse<ApiResponse<ExpenseStats>> = await api.get(`/expenses/stats?${params}`);
    return response.data;
  },

  categorizeExpense: async (data: { description: string; amount?: number }): Promise<ApiResponse<{ category: string; subcategory?: string; confidence: number }>> => {
    const response: AxiosResponse<ApiResponse<{ category: string; subcategory?: string; confidence: number }>> = await api.post('/expenses/categorize', data);
    return response.data;
  },
};

// Users API
export const usersAPI = {
  getStats: async (period?: string): Promise<ApiResponse<UserStats>> => {
    const params = period ? `?period=${period}` : '';
    const response: AxiosResponse<ApiResponse<UserStats>> = await api.get(`/users/stats${params}`);
    return response.data;
  },
};

export default api;
