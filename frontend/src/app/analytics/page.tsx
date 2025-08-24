'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Download,
  ArrowLeft,
  Target,
  Brain,
  Filter
} from 'lucide-react';
import { User, UserStats, Expense } from '@/types';
import { usersAPI, expensesAPI } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import ExpenseChart from '@/components/charts/ExpenseChart';
import BudgetManager from '@/components/budget/BudgetManager';
import ExportManager from '@/components/export/ExportManager';
import AdvancedSearch from '@/components/search/AdvancedSearch';

export default function AnalyticsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showExport, setShowExport] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('30');
  const router = useRouter();

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      router.push('/auth/login');
      return;
    }

    try {
      setUser(JSON.parse(userData));
      loadData();
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/auth/login');
    }
  }, [router, selectedPeriod]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [statsResponse, expensesResponse] = await Promise.all([
        usersAPI.getStats(selectedPeriod),
        expensesAPI.getExpenses({ limit: 100, sortBy: 'date', sortOrder: 'desc' })
      ]);

      if (statsResponse.success && statsResponse.data) {
        setStats(statsResponse.data);
      }

      if (expensesResponse.success && expensesResponse.data) {
        setExpenses(expensesResponse.data.expenses);
      }
    } catch (error) {
      console.error('Error loading analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFiltersChange = async (filters: any) => {
    try {
      const response = await expensesAPI.getExpenses({
        ...filters,
        limit: 100,
      });

      if (response.success && response.data) {
        setExpenses(response.data.expenses);
      }
    } catch (error) {
      console.error('Error applying filters:', error);
      toast.error('Failed to apply filters');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="mr-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <BarChart3 className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="input"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
                <option value="365">Last year</option>
              </select>
              
              <button
                onClick={() => setShowSearch(!showSearch)}
                className={`btn ${showSearch ? 'btn-primary' : 'btn-secondary'} flex items-center`}
              >
                <Filter className="h-4 w-4 mr-2" />
                Search
              </button>
              
              <button
                onClick={() => setShowExport(true)}
                className="btn btn-secondary flex items-center"
              >
                <Download className="h-4 w-4 mr-2" />
                Export
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Filters */}
        {showSearch && (
          <div className="mb-8">
            <AdvancedSearch
              onFiltersChange={handleFiltersChange}
              onClose={() => setShowSearch(false)}
              isExpanded={true}
            />
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-primary-100 rounded-lg">
                <span className="text-primary-600 text-xl font-bold">₹</span>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats ? formatCurrency(stats.overview.totalAmount) : '₹0.00'}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-success-100 rounded-lg">
                <Calendar className="h-6 w-6 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Transactions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.overview.totalExpenses || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-indigo-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Daily Average</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats ? formatCurrency(stats.overview.avgExpense) : '₹0.00'}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Brain className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">AI Categorized</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.aiStats.categorizedByAI || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        {stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <ExpenseChart 
              stats={stats} 
              type="line" 
              title="Spending Trend Over Time" 
            />
            <ExpenseChart 
              stats={stats} 
              type="bar" 
              title="Spending by Category" 
            />
          </div>
        )}

        {/* Budget and Payment Methods */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <BudgetManager expenses={expenses} />
          
          {stats && (
            <ExpenseChart 
              stats={stats} 
              type="doughnut" 
              title="Payment Methods Distribution" 
            />
          )}
        </div>

        {/* AI Insights */}
        {stats?.insights && stats.insights.length > 0 && (
          <div className="card mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Brain className="h-5 w-5 mr-2 text-primary-600" />
              AI-Powered Financial Insights
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {stats.insights.map((insight, index) => (
                <div key={index} className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
                  <p className="text-blue-800">{insight}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Detailed Statistics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Categories */}
          {stats?.topCategories && stats.topCategories.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Breakdown</h3>
              <div className="space-y-4">
                {stats.topCategories.map((category, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full bg-primary-600 mr-3"></div>
                      <div>
                        <span className="text-gray-900 font-medium">{category.category}</span>
                        <p className="text-sm text-gray-500">{category.count} transactions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-900 font-medium">
                        {formatCurrency(category.amount)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {category.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Payment Methods */}
          {stats?.paymentMethodBreakdown && stats.paymentMethodBreakdown.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h3>
              <div className="space-y-4">
                {stats.paymentMethodBreakdown.map((method, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full bg-green-600 mr-3"></div>
                      <span className="text-gray-900 capitalize">
                        {method.method.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-900 font-medium">
                        {formatCurrency(method.amount)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {method.percentage.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Export Modal */}
      {showExport && (
        <ExportManager onClose={() => setShowExport(false)} />
      )}
    </div>
  );
}
