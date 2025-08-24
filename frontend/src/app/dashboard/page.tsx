'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
  PlusCircle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  Brain,
  LogOut,
  BarChart3,
  Download,
  Settings,
  Camera,
  Mic,
  Bell,
  Trophy
} from 'lucide-react';
import { User, UserStats } from '@/types';
import { usersAPI } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import AddExpenseForm from '@/components/forms/AddExpenseForm';
import ExpenseList from '@/components/ExpenseList';
// Advanced components temporarily disabled for debugging
// import ReceiptScanner from '@/components/receipt/ReceiptScanner';
// import VoiceExpenseInput from '@/components/voice/VoiceExpenseInput';
// import NotificationCenter from '@/components/notifications/NotificationCenter';
// import SmartInsights from '@/components/insights/SmartInsights';
// import AchievementSystem from '@/components/gamification/AchievementSystem';

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isReceiptScannerOpen, setIsReceiptScannerOpen] = useState(false);
  const [isVoiceInputOpen, setIsVoiceInputOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [budgets, setBudgets] = useState<any[]>([]);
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
      loadStats();
    } catch (error) {
      console.error('Error parsing user data:', error);
      router.push('/auth/login');
    }
  }, [router]);

  const loadStats = async () => {
    try {
      const response = await usersAPI.getStats('30');
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const handleExpenseAdded = () => {
    // Reload stats and expense list after adding expense
    loadStats();
    setRefreshTrigger(prev => prev + 1);
  };

  const handleReceiptScanned = (data: any) => {
    // Pre-fill the add expense form with scanned data
    setIsReceiptScannerOpen(false);
    setIsAddExpenseOpen(true);
    // You would pass the scanned data to the form here
  };

  const handleVoiceExpense = (data: any) => {
    // Pre-fill the add expense form with voice data
    setIsVoiceInputOpen(false);
    setIsAddExpenseOpen(true);
    // You would pass the voice data to the form here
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
              <Brain className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">AI Expense Tracker</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.name}</span>

              <button
                onClick={() => setIsNotificationOpen(true)}
                className="relative btn btn-secondary flex items-center"
              >
                <Bell className="h-4 w-4 mr-2" />
                Alerts
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse"></span>
              </button>

              <button
                onClick={() => router.push('/settings')}
                className="btn btn-secondary flex items-center"
              >
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </button>

              <button
                onClick={handleLogout}
                className="btn btn-secondary flex items-center"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <button
              onClick={() => setIsAddExpenseOpen(true)}
              className="btn btn-primary flex flex-col items-center py-4"
            >
              <PlusCircle className="h-6 w-6 mb-2" />
              <span className="text-sm">Add Expense</span>
            </button>

            <button
              onClick={() => router.push('/receipt-scanner')}
              className="btn btn-secondary flex flex-col items-center py-4"
            >
              <Camera className="h-6 w-6 mb-2" />
              <span className="text-sm">Scan Receipt</span>
            </button>

            <button
              onClick={() => router.push('/voice-input')}
              className="btn btn-secondary flex flex-col items-center py-4"
            >
              <Mic className="h-6 w-6 mb-2" />
              <span className="text-sm">Voice Input</span>
            </button>

            <button
              onClick={() => router.push('/analytics')}
              className="btn btn-secondary flex flex-col items-center py-4"
            >
              <BarChart3 className="h-6 w-6 mb-2" />
              <span className="text-sm">Analytics</span>
            </button>

            <button
              onClick={() => router.push('/advanced-analytics')}
              className="btn btn-primary flex flex-col items-center py-4"
            >
              <Brain className="h-6 w-6 mb-2" />
              <span className="text-sm">AI Analytics</span>
            </button>

            <button
              onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
              className="btn btn-secondary flex flex-col items-center py-4"
            >
              <Trophy className="h-6 w-6 mb-2" />
              <span className="text-sm">Achievements</span>
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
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
                <p className="text-sm font-medium text-gray-600">Expenses</p>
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
                <p className="text-sm font-medium text-gray-600">Avg. Expense</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats ? formatCurrency(stats.overview.avgExpense) : '₹0.00'}
                </p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center">
              <div className={`p-2 rounded-lg ${
                (stats?.overview.spendingChange || 0) >= 0 
                  ? 'bg-red-100' 
                  : 'bg-green-100'
              }`}>
                {(stats?.overview.spendingChange || 0) >= 0 ? (
                  <TrendingUp className="h-6 w-6 text-red-600" />
                ) : (
                  <TrendingDown className="h-6 w-6 text-green-600" />
                )}
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Change</p>
                <p className={`text-2xl font-bold ${
                  (stats?.overview.spendingChange || 0) >= 0 
                    ? 'text-red-600' 
                    : 'text-green-600'
                }`}>
                  {stats?.overview.spendingChange 
                    ? `${stats.overview.spendingChange > 0 ? '+' : ''}${stats.overview.spendingChange.toFixed(1)}%`
                    : '0%'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Insights */}
        {stats?.insights && stats.insights.length > 0 && (
          <div className="card mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Brain className="h-5 w-5 mr-2 text-primary-600" />
              AI Insights
            </h3>
            <div className="space-y-3">
              {stats.insights.map((insight, index) => (
                <div key={index} className="p-3 bg-blue-50 rounded-lg">
                  <p className="text-blue-800">{insight}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Categories */}
          {stats?.topCategories && stats.topCategories.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Spending Categories</h3>
              <div className="space-y-4">
                {stats.topCategories.slice(0, 5).map((category, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full bg-primary-600 mr-3"></div>
                      <span className="text-gray-900">{category.category}</span>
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

          {/* Expense List */}
          <ExpenseList refreshTrigger={refreshTrigger} />
        </div>

        {/* Advanced Features Coming Soon */}
        <div className="mb-8">
          <div className="card text-center py-8">
            <div className="text-6xl mb-4">🚀</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Advanced Features</h3>
            <p className="text-gray-600 mb-4">
              Smart Insights, Achievement System, and more coming soon!
            </p>
            <div className="flex justify-center space-x-4 text-sm text-gray-500">
              <span>🧠 AI Insights</span>
              <span>🏆 Achievements</span>
              <span>📊 Advanced Analytics</span>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {(!stats || stats.overview.totalExpenses === 0) && (
          <div className="text-center py-12">
            <Brain className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses yet</h3>
            <p className="text-gray-600 mb-6">
              Start tracking your expenses to get AI-powered insights and analytics.
            </p>
            <button
              onClick={() => setIsAddExpenseOpen(true)}
              className="btn btn-primary"
            >
              <PlusCircle className="h-5 w-5 mr-2" />
              Add Your First Expense
            </button>
          </div>
        )}
      </main>

      {/* Modals */}
      <AddExpenseForm
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        onSuccess={handleExpenseAdded}
      />

      {/* Advanced modals temporarily disabled */}
      {isReceiptScannerOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 text-center max-w-sm mx-4">
            <div className="text-6xl mb-4">📸</div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Receipt Scanner</h3>
            <p className="text-gray-600 mb-4">Feature coming soon!</p>
            <button
              onClick={() => setIsReceiptScannerOpen(false)}
              className="btn btn-primary"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {isVoiceInputOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 text-center max-w-sm mx-4">
            <div className="text-6xl mb-4">🎙️</div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Voice Input</h3>
            <p className="text-gray-600 mb-4">Feature coming soon!</p>
            <button
              onClick={() => setIsVoiceInputOpen(false)}
              className="btn btn-primary"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {isNotificationOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 text-center max-w-sm mx-4">
            <div className="text-6xl mb-4">🔔</div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Notifications</h3>
            <p className="text-gray-600 mb-4">Feature coming soon!</p>
            <button
              onClick={() => setIsNotificationOpen(false)}
              className="btn btn-primary"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
