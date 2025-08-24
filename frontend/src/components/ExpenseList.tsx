'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { 
  Calendar, 
  DollarSign, 
  Tag, 
  Brain, 
  Trash2, 
  Edit,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Expense } from '@/types';
import { expensesAPI } from '@/lib/api';
import { formatCurrency, formatDate, getCategoryColor, getPaymentMethodIcon } from '@/lib/utils';

interface ExpenseListProps {
  refreshTrigger?: number;
}

export default function ExpenseList({ refreshTrigger }: ExpenseListProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const loadExpenses = async (page = 1) => {
    setIsLoading(true);
    try {
      const response = await expensesAPI.getExpenses({
        page,
        limit: 10,
        sortBy: 'date',
        sortOrder: 'desc',
      });

      if (response.success && response.data) {
        setExpenses(response.data.expenses);
        setCurrentPage(response.data.pagination.currentPage);
        setTotalPages(response.data.pagination.totalPages);
        setTotalItems(response.data.pagination.totalItems);
      }
    } catch (error) {
      console.error('Error loading expenses:', error);
      toast.error('Failed to load expenses');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
  }, [refreshTrigger]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this expense?')) {
      return;
    }

    try {
      const response = await expensesAPI.deleteExpense(id);
      if (response.success) {
        toast.success('Expense deleted successfully');
        loadExpenses(currentPage);
      }
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast.error('Failed to delete expense');
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      loadExpenses(page);
    }
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
              <div className="h-6 bg-gray-200 rounded w-20"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (expenses.length === 0) {
    return (
      <div className="card text-center py-12">
        <span className="text-6xl text-gray-400 mx-auto mb-4 block">₹</span>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses yet</h3>
        <p className="text-gray-600">Start by adding your first expense to see it here.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Recent Expenses</h3>
        <span className="text-sm text-gray-500">{totalItems} total</span>
      </div>

      <div className="space-y-4">
        {expenses.map((expense) => (
          <div
            key={expense._id}
            className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {/* Category Color Indicator */}
            <div
              className="w-4 h-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: getCategoryColor(expense.category) }}
            ></div>

            {/* Expense Details */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h4 className="text-sm font-medium text-gray-900 truncate">
                  {expense.description}
                </h4>
                {expense.aiGenerated?.category && (
                  <Brain className="h-3 w-3 text-blue-500" title="AI Categorized" />
                )}
              </div>
              
              <div className="flex items-center space-x-4 text-xs text-gray-500">
                <span className="flex items-center">
                  <Tag className="h-3 w-3 mr-1" />
                  {expense.category}
                  {expense.subcategory && ` • ${expense.subcategory}`}
                </span>
                
                <span className="flex items-center">
                  <Calendar className="h-3 w-3 mr-1" />
                  {formatDate(expense.date)}
                </span>
                
                <span className="flex items-center">
                  <span className="mr-1">{getPaymentMethodIcon(expense.paymentMethod)}</span>
                  {expense.paymentMethod.replace('_', ' ')}
                </span>
              </div>

              {/* Tags */}
              {expense.tags && expense.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {expense.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                    >
                      {tag}
                    </span>
                  ))}
                  {expense.tags.length > 3 && (
                    <span className="text-xs text-gray-500">
                      +{expense.tags.length - 3} more
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Amount */}
            <div className="text-right flex-shrink-0">
              <div className="text-lg font-semibold text-gray-900">
                {formatCurrency(expense.amount)}
              </div>
              {expense.aiGenerated?.category && (
                <div className="text-xs text-blue-600">
                  {Math.round(expense.aiGenerated.confidence * 100)}% confidence
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 flex-shrink-0">
              <button
                onClick={() => handleDelete(expense._id)}
                className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                title="Delete expense"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6 pt-4 border-t">
          <div className="text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            
            <span className="px-3 py-1 text-sm text-gray-700">
              {currentPage}
            </span>
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
