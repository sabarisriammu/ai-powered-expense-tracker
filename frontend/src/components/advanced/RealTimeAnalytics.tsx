'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Line, Bar, Doughnut, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { TrendingUp, TrendingDown, DollarSign, Target, Brain, Zap, ArrowLeft, Home, BarChart3 } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface AnalyticsData {
  totalExpenses: number;
  monthlyGrowth: number;
  categoryBreakdown: { [key: string]: number };
  weeklyTrends: number[];
  predictedNextMonth: number;
  savingsGoalProgress: number;
  spendingScore: number;
}

export default function RealTimeAnalytics() {
  const router = useRouter();
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalExpenses: 45230,
    monthlyGrowth: 12.5,
    categoryBreakdown: {
      'Food & Dining': 15000,
      'Transportation': 8500,
      'Shopping': 12000,
      'Entertainment': 5500,
      'Bills & Utilities': 4230
    },
    weeklyTrends: [3200, 2800, 4100, 3600, 2900, 3800, 4200],
    predictedNextMonth: 48500,
    savingsGoalProgress: 68,
    spendingScore: 7.8
  });

  const [isRealTime, setIsRealTime] = useState(false);

  // Simulate real-time updates
  useEffect(() => {
    if (!isRealTime) return;

    const interval = setInterval(() => {
      setAnalyticsData(prev => ({
        ...prev,
        totalExpenses: prev.totalExpenses + Math.random() * 100 - 50,
        monthlyGrowth: prev.monthlyGrowth + (Math.random() - 0.5) * 2,
        weeklyTrends: prev.weeklyTrends.map(val => val + Math.random() * 200 - 100)
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, [isRealTime]);

  // Chart configurations
  const lineChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Daily Spending',
        data: analyticsData.weeklyTrends,
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const doughnutData = {
    labels: Object.keys(analyticsData.categoryBreakdown),
    datasets: [
      {
        data: Object.values(analyticsData.categoryBreakdown),
        backgroundColor: [
          '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#06b6d4'
        ],
        borderWidth: 0,
      }
    ]
  };

  const radarData = {
    labels: ['Budget Control', 'Savings Rate', 'Category Balance', 'Trend Analysis', 'Goal Achievement'],
    datasets: [
      {
        label: 'Financial Health Score',
        data: [8.5, 7.2, 6.8, 9.1, 7.8],
        backgroundColor: 'rgba(34, 197, 94, 0.2)',
        borderColor: 'rgb(34, 197, 94)',
        pointBackgroundColor: 'rgb(34, 197, 94)',
      }
    ]
  };

  return (
    <div className="space-y-6">
      {/* Navigation Header */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors"
            >
              <Home className="h-4 w-4" />
              <span>Dashboard</span>
            </button>

            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">AI-Powered Analytics</h2>
                <p className="text-gray-600">Real-time insights and predictions</p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push('/analytics')}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-indigo-100 hover:bg-indigo-200 text-indigo-700 transition-colors"
            >
              <BarChart3 className="h-4 w-4" />
              <span>Standard Analytics</span>
            </button>

            <button
              onClick={() => setIsRealTime(!isRealTime)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                isRealTime
                  ? 'bg-green-100 text-green-700 border border-green-200'
                  : 'bg-gray-100 text-gray-700 border border-gray-200'
              }`}
            >
              <Zap className={`h-4 w-4 ${isRealTime ? 'text-green-500' : 'text-gray-500'}`} />
              <span>{isRealTime ? 'Live Mode' : 'Static Mode'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">₹{analyticsData.totalExpenses.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            {analyticsData.monthlyGrowth > 0 ? (
              <TrendingUp className="h-4 w-4 text-red-500" />
            ) : (
              <TrendingDown className="h-4 w-4 text-green-500" />
            )}
            <span className={`ml-2 text-sm font-medium ${
              analyticsData.monthlyGrowth > 0 ? 'text-red-600' : 'text-green-600'
            }`}>
              {Math.abs(analyticsData.monthlyGrowth).toFixed(1)}% from last month
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">AI Prediction</p>
              <p className="text-2xl font-bold text-gray-900">₹{analyticsData.predictedNextMonth.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Brain className="h-8 w-8 text-purple-600" />
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-600">Next month forecast</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Savings Goal</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.savingsGoalProgress}%</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Target className="h-8 w-8 text-green-600" />
            </div>
          </div>
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${analyticsData.savingsGoalProgress}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Spending Score</p>
              <p className="text-2xl font-bold text-gray-900">{analyticsData.spendingScore}/10</p>
            </div>
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-white font-bold ${
              analyticsData.spendingScore >= 8 ? 'bg-green-500' :
              analyticsData.spendingScore >= 6 ? 'bg-yellow-500' : 'bg-red-500'
            }`}>
              {analyticsData.spendingScore.toFixed(1)}
            </div>
          </div>
          <p className="mt-4 text-sm text-gray-600">AI-calculated health score</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Trends */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Spending Trends</h3>
          <div style={{ height: '300px' }}>
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Category Breakdown</h3>
          <div style={{ height: '300px' }}>
            <Doughnut data={doughnutData} options={chartOptions} />
          </div>
        </div>

        {/* Financial Health Radar */}
        <div className="bg-white p-6 rounded-xl shadow-sm border lg:col-span-2">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Financial Health Analysis</h3>
          <div className="max-w-md mx-auto" style={{ height: '400px' }}>
            <Radar data={radarData} options={chartOptions} />
          </div>
        </div>
      </div>
    </div>
  );
}
