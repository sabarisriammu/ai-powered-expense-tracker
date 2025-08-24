import { Response } from 'express';
import Expense from '../models/Expense';
import { AuthRequest } from '../middleware/auth';
import aiService from '../services/aiService';

// @desc    Get user statistics and insights
// @route   GET /api/users/stats
// @access  Private
export const getUserStats = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!._id;
    const { period = '30' } = req.query; // Default to last 30 days

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - parseInt(period as string));

    // Get expenses for the period
    const expenses = await Expense.find({
      userId,
      date: { $gte: startDate, $lte: endDate },
    }).lean();

    // Calculate basic stats
    const totalExpenses = expenses.length;
    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const avgExpense = totalExpenses > 0 ? totalAmount / totalExpenses : 0;

    // Category breakdown
    const categoryStats: { [key: string]: { amount: number; count: number } } = {};
    expenses.forEach(exp => {
      if (!categoryStats[exp.category]) {
        categoryStats[exp.category] = { amount: 0, count: 0 };
      }
      categoryStats[exp.category].amount += exp.amount;
      categoryStats[exp.category].count += 1;
    });

    // Top categories
    const topCategories = Object.entries(categoryStats)
      .map(([category, stats]) => ({
        category,
        amount: stats.amount,
        count: stats.count,
        percentage: (stats.amount / totalAmount) * 100,
      }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    // Daily spending trend
    const dailySpending: { [key: string]: number } = {};
    expenses.forEach(exp => {
      const dateKey = exp.date.toISOString().split('T')[0];
      dailySpending[dateKey] = (dailySpending[dateKey] || 0) + exp.amount;
    });

    const spendingTrend = Object.entries(dailySpending)
      .map(([date, amount]) => ({ date, amount }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Payment method breakdown
    const paymentMethodStats: { [key: string]: number } = {};
    expenses.forEach(exp => {
      paymentMethodStats[exp.paymentMethod] = (paymentMethodStats[exp.paymentMethod] || 0) + exp.amount;
    });

    // AI-generated insights
    const insights = await aiService.generateInsights(expenses);

    // Compare with previous period
    const prevStartDate = new Date(startDate);
    prevStartDate.setDate(prevStartDate.getDate() - parseInt(period as string));
    const prevExpenses = await Expense.find({
      userId,
      date: { $gte: prevStartDate, $lt: startDate },
    }).lean();

    const prevTotalAmount = prevExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const spendingChange = prevTotalAmount > 0 
      ? ((totalAmount - prevTotalAmount) / prevTotalAmount) * 100 
      : 0;

    res.status(200).json({
      success: true,
      data: {
        period: {
          days: parseInt(period as string),
          startDate,
          endDate,
        },
        overview: {
          totalExpenses,
          totalAmount,
          avgExpense,
          spendingChange,
        },
        topCategories,
        spendingTrend,
        paymentMethodBreakdown: Object.entries(paymentMethodStats).map(([method, amount]) => ({
          method,
          amount,
          percentage: (amount / totalAmount) * 100,
        })),
        insights,
        aiStats: {
          categorizedByAI: expenses.filter(exp => exp.aiGenerated?.category).length,
          avgConfidence: expenses
            .filter(exp => exp.aiGenerated?.category)
            .reduce((sum, exp) => sum + (exp.aiGenerated?.confidence || 0), 0) / 
            expenses.filter(exp => exp.aiGenerated?.category).length || 0,
        },
      },
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user statistics',
    });
  }
};
