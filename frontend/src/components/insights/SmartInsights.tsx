'use client';

import { useState, useEffect } from 'react';
import { 
  Brain, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Target,
  Calendar,
  DollarSign,
  Lightbulb,
  Award
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface SmartInsight {
  id: string;
  type: 'prediction' | 'anomaly' | 'recommendation' | 'achievement' | 'warning';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  confidence: number;
  actionable: boolean;
  data?: any;
}

interface SmartInsightsProps {
  expenses: any[];
  budgets: any[];
}

export default function SmartInsights({ expenses, budgets }: SmartInsightsProps) {
  const [insights, setInsights] = useState<SmartInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedInsight, setSelectedInsight] = useState<SmartInsight | null>(null);

  useEffect(() => {
    generateInsights();
  }, [expenses, budgets]);

  const generateInsights = async () => {
    setIsLoading(true);
    
    // Simulate ML processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const generatedInsights: SmartInsight[] = [];

    // Spending Pattern Analysis
    if (expenses.length > 0) {
      const weekendSpending = analyzeWeekendSpending();
      if (weekendSpending) generatedInsights.push(weekendSpending);

      const categoryTrend = analyzeCategoryTrends();
      if (categoryTrend) generatedInsights.push(categoryTrend);

      const unusualSpending = detectAnomalies();
      if (unusualSpending) generatedInsights.push(unusualSpending);

      const monthlyPrediction = predictMonthlySpending();
      if (monthlyPrediction) generatedInsights.push(monthlyPrediction);

      const savingsOpportunity = findSavingsOpportunities();
      if (savingsOpportunity) generatedInsights.push(savingsOpportunity);
    }

    // Budget Analysis
    if (budgets.length > 0) {
      const budgetInsight = analyzeBudgetPerformance();
      if (budgetInsight) generatedInsights.push(budgetInsight);
    }

    // Achievement Detection
    const achievement = detectAchievements();
    if (achievement) generatedInsights.push(achievement);

    setInsights(generatedInsights);
    setIsLoading(false);
  };

  const analyzeWeekendSpending = (): SmartInsight | null => {
    const weekdayExpenses = expenses.filter(exp => {
      const day = new Date(exp.date).getDay();
      return day >= 1 && day <= 5; // Monday to Friday
    });
    
    const weekendExpenses = expenses.filter(exp => {
      const day = new Date(exp.date).getDay();
      return day === 0 || day === 6; // Saturday and Sunday
    });

    if (weekdayExpenses.length === 0 || weekendExpenses.length === 0) return null;

    const weekdayAvg = weekdayExpenses.reduce((sum, exp) => sum + exp.amount, 0) / weekdayExpenses.length;
    const weekendAvg = weekendExpenses.reduce((sum, exp) => sum + exp.amount, 0) / weekendExpenses.length;
    
    const difference = ((weekendAvg - weekdayAvg) / weekdayAvg) * 100;

    if (Math.abs(difference) > 20) {
      return {
        id: 'weekend-spending',
        type: difference > 0 ? 'warning' : 'recommendation',
        title: difference > 0 ? 'High Weekend Spending' : 'Great Weekend Control',
        description: `You spend ${Math.abs(difference).toFixed(1)}% ${difference > 0 ? 'more' : 'less'} on weekends compared to weekdays (${formatCurrency(weekendAvg)} vs ${formatCurrency(weekdayAvg)})`,
        impact: difference > 30 ? 'high' : 'medium',
        confidence: 85,
        actionable: true,
        data: { weekdayAvg, weekendAvg, difference }
      };
    }
    return null;
  };

  const analyzeCategoryTrends = (): SmartInsight | null => {
    const categorySpending = expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {} as Record<string, number>);

    const topCategory = Object.entries(categorySpending)
      .sort(([,a], [,b]) => b - a)[0];

    if (topCategory) {
      const [category, amount] = topCategory;
      const percentage = (amount / expenses.reduce((sum, exp) => sum + exp.amount, 0)) * 100;

      return {
        id: 'category-trend',
        type: 'prediction',
        title: `${category} Dominates Your Spending`,
        description: `${category} accounts for ${percentage.toFixed(1)}% of your total spending (${formatCurrency(amount)}). Consider setting a specific budget for this category.`,
        impact: percentage > 40 ? 'high' : 'medium',
        confidence: 92,
        actionable: true,
        data: { category, amount, percentage }
      };
    }
    return null;
  };

  const detectAnomalies = (): SmartInsight | null => {
    if (expenses.length < 10) return null;

    const amounts = expenses.map(exp => exp.amount);
    const avg = amounts.reduce((sum, amt) => sum + amt, 0) / amounts.length;
    const stdDev = Math.sqrt(amounts.reduce((sum, amt) => sum + Math.pow(amt - avg, 2), 0) / amounts.length);
    
    const anomalies = expenses.filter(exp => Math.abs(exp.amount - avg) > 2 * stdDev);
    
    if (anomalies.length > 0) {
      const largestAnomaly = anomalies.sort((a, b) => b.amount - a.amount)[0];
      
      return {
        id: 'anomaly-detection',
        type: 'anomaly',
        title: 'Unusual Spending Detected',
        description: `Your expense of ${formatCurrency(largestAnomaly.amount)} for "${largestAnomaly.description}" is significantly higher than your usual spending pattern.`,
        impact: 'medium',
        confidence: 78,
        actionable: false,
        data: { anomaly: largestAnomaly, avgSpending: avg }
      };
    }
    return null;
  };

  const predictMonthlySpending = (): SmartInsight | null => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const currentDate = new Date().getDate();
    
    const thisMonthExpenses = expenses.filter(exp => {
      const expDate = new Date(exp.date);
      return expDate.getMonth() === currentMonth && expDate.getFullYear() === currentYear;
    });

    if (thisMonthExpenses.length === 0) return null;

    const spentSoFar = thisMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const dailyAverage = spentSoFar / currentDate;
    const projectedTotal = dailyAverage * daysInMonth;

    return {
      id: 'monthly-prediction',
      type: 'prediction',
      title: 'Monthly Spending Forecast',
      description: `Based on your current spending pattern, you're projected to spend ${formatCurrency(projectedTotal)} this month. You've spent ${formatCurrency(spentSoFar)} so far.`,
      impact: 'medium',
      confidence: 75,
      actionable: true,
      data: { spentSoFar, projectedTotal, dailyAverage }
    };
  };

  const findSavingsOpportunities = (): SmartInsight | null => {
    const subscriptionKeywords = ['netflix', 'spotify', 'amazon prime', 'subscription', 'monthly'];
    const subscriptions = expenses.filter(exp => 
      subscriptionKeywords.some(keyword => 
        exp.description.toLowerCase().includes(keyword)
      )
    );

    if (subscriptions.length > 2) {
      const totalSubscriptionCost = subscriptions.reduce((sum, exp) => sum + exp.amount, 0);
      
      return {
        id: 'savings-opportunity',
        type: 'recommendation',
        title: 'Subscription Optimization',
        description: `You have ${subscriptions.length} subscription-related expenses totaling ${formatCurrency(totalSubscriptionCost)}. Consider reviewing which ones you actively use.`,
        impact: 'medium',
        confidence: 70,
        actionable: true,
        data: { subscriptions, totalCost: totalSubscriptionCost }
      };
    }
    return null;
  };

  const analyzeBudgetPerformance = (): SmartInsight | null => {
    const overBudgetCategories = budgets.filter(budget => budget.spent > budget.amount);
    
    if (overBudgetCategories.length > 0) {
      const totalOverspend = overBudgetCategories.reduce((sum, budget) => 
        sum + (budget.spent - budget.amount), 0
      );

      return {
        id: 'budget-performance',
        type: 'warning',
        title: 'Budget Exceeded',
        description: `You've exceeded budgets in ${overBudgetCategories.length} categories, overspending by ${formatCurrency(totalOverspend)} total.`,
        impact: 'high',
        confidence: 100,
        actionable: true,
        data: { overBudgetCategories, totalOverspend }
      };
    }
    return null;
  };

  const detectAchievements = (): SmartInsight | null => {
    const achievements = [];
    
    // Check for consistent tracking
    if (expenses.length >= 50) {
      achievements.push('Expense Tracking Master');
    }
    
    // Check for budget adherence
    const onBudgetCategories = budgets.filter(budget => budget.spent <= budget.amount * 0.9);
    if (onBudgetCategories.length >= 3) {
      achievements.push('Budget Champion');
    }

    if (achievements.length > 0) {
      return {
        id: 'achievement',
        type: 'achievement',
        title: 'Achievement Unlocked! 🏆',
        description: `Congratulations! You've earned: ${achievements.join(', ')}`,
        impact: 'low',
        confidence: 100,
        actionable: false,
        data: { achievements }
      };
    }
    return null;
  };

  const getInsightIcon = (type: SmartInsight['type']) => {
    switch (type) {
      case 'prediction':
        return <TrendingUp className="h-5 w-5 text-blue-500" />;
      case 'anomaly':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      case 'recommendation':
        return <Lightbulb className="h-5 w-5 text-yellow-500" />;
      case 'achievement':
        return <Award className="h-5 w-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-5 w-5 text-orange-500" />;
      default:
        return <Brain className="h-5 w-5 text-purple-500" />;
    }
  };

  const getImpactColor = (impact: SmartInsight['impact']) => {
    switch (impact) {
      case 'high':
        return 'border-l-red-500 bg-red-50';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'low':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mr-3"></div>
          <span className="text-gray-600">Analyzing your spending patterns...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Brain className="h-5 w-5 mr-2 text-primary-600" />
          Smart Financial Insights
        </h3>
        <span className="text-sm text-gray-500">
          AI-powered analysis
        </span>
      </div>

      {insights.length === 0 ? (
        <div className="text-center py-8">
          <Brain className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">
            Add more expenses to get personalized insights
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {insights.map((insight) => (
            <div
              key={insight.id}
              className={`p-4 border-l-4 rounded-lg cursor-pointer transition-all hover:shadow-md ${getImpactColor(insight.impact)}`}
              onClick={() => setSelectedInsight(insight)}
            >
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-0.5">
                  {getInsightIcon(insight.type)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">
                      {insight.title}
                    </h4>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-gray-500">
                        {insight.confidence}% confidence
                      </span>
                      {insight.actionable && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Actionable
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-700">
                    {insight.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
