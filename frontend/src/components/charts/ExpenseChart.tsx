'use client';

import { useEffect, useRef } from 'react';
import { UserStats } from '@/types';
import { getCategoryColor } from '@/lib/utils';

// Simple chart placeholder component
interface ChartProps {
  data: any;
  options: any;
}

const SimpleChart = ({ data, options }: ChartProps) => {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
      <div className="text-center">
        <div className="text-4xl mb-2">📊</div>
        <p className="text-gray-600">Chart visualization</p>
        <p className="text-sm text-gray-500">{options.plugins?.title?.text}</p>
      </div>
    </div>
  );
};

// Chart registration removed for now

interface ExpenseChartProps {
  stats: UserStats;
  type: 'line' | 'bar' | 'doughnut';
  title: string;
}

export default function ExpenseChart({ stats, type, title }: ExpenseChartProps) {
  const chartRef = useRef<any>(null);

  const getSpendingTrendData = () => {
    const labels = stats.spendingTrend.map(item => {
      const date = new Date(item.date);
      return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    });

    const data = stats.spendingTrend.map(item => item.amount);

    return {
      labels,
      datasets: [
        {
          label: 'Daily Spending (₹)',
          data,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
      ],
    };
  };

  const getCategoryData = () => {
    const labels = stats.topCategories.map(cat => cat.category);
    const data = stats.topCategories.map(cat => cat.amount);
    const colors = stats.topCategories.map(cat => getCategoryColor(cat.category));

    return {
      labels,
      datasets: [
        {
          label: 'Amount (₹)',
          data,
          backgroundColor: colors,
          borderColor: colors.map(color => color + '80'),
          borderWidth: 1,
        },
      ],
    };
  };

  const getPaymentMethodData = () => {
    const labels = stats.paymentMethodBreakdown.map(pm => 
      pm.method.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
    );
    const data = stats.paymentMethodBreakdown.map(pm => pm.amount);
    
    const colors = [
      '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'
    ];

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors.slice(0, data.length),
          borderColor: colors.slice(0, data.length).map(color => color + '80'),
          borderWidth: 2,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          usePointStyle: true,
          padding: 20,
        },
      },
      title: {
        display: true,
        text: title,
        font: {
          size: 16,
          weight: 'bold',
        },
        padding: 20,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        callbacks: {
          label: function(context: any) {
            if (type === 'doughnut') {
              const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
              const percentage = ((context.parsed * 100) / total).toFixed(1);
              return `${context.label}: ₹${context.parsed.toLocaleString('en-IN')} (${percentage}%)`;
            }
            return `${context.dataset.label}: ₹${context.parsed.y?.toLocaleString('en-IN') || context.parsed.toLocaleString('en-IN')}`;
          },
        },
      },
    },
    scales: type !== 'doughnut' ? {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: any) {
            return '₹' + value.toLocaleString('en-IN');
          },
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    } : undefined,
  };

  const renderChart = () => {
    let chartData;

    switch (type) {
      case 'line':
        chartData = getSpendingTrendData();
        return <SimpleChart data={chartData} options={chartOptions} />;
      case 'bar':
        chartData = getCategoryData();
        return <SimpleChart data={chartData} options={chartOptions} />;
      case 'doughnut':
        chartData = getPaymentMethodData();
        return <SimpleChart data={chartData} options={chartOptions} />;
      default:
        return null;
    }
  };

  return (
    <div className="card">
      <div className="h-80">
        {renderChart()}
      </div>
    </div>
  );
}
