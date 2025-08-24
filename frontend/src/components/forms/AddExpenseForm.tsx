'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { X, Brain, DollarSign, Calendar, CreditCard, Tag } from 'lucide-react';
import { expensesAPI } from '@/lib/api';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS } from '@/types';

interface AddExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ExpenseFormData {
  amount: number;
  description: string;
  category: string;
  subcategory?: string;
  date: string;
  paymentMethod: string;
  tags: string;
  notes?: string;
}

export default function AddExpenseForm({ isOpen, onClose, onSuccess }: AddExpenseFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isCategorizingAI, setIsCategorizingAI] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{
    category: string;
    subcategory?: string;
    confidence: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      paymentMethod: 'credit_card',
    },
  });

  const description = watch('description');

  const handleAICategorization = async () => {
    if (!description || description.length < 3) {
      toast.error('Please enter a description first');
      return;
    }

    setIsCategorizingAI(true);
    try {
      const response = await expensesAPI.categorizeExpense({
        description,
        amount: watch('amount'),
      });

      if (response.success && response.data) {
        setAiSuggestion(response.data);
        setValue('category', response.data.category);
        if (response.data.subcategory) {
          setValue('subcategory', response.data.subcategory);
        }
        toast.success(`AI suggests: ${response.data.category} (${Math.round(response.data.confidence * 100)}% confidence)`);
      }
    } catch (error) {
      console.error('AI categorization error:', error);
      toast.error('AI categorization failed, please select manually');
    } finally {
      setIsCategorizingAI(false);
    }
  };

  const onSubmit = async (data: ExpenseFormData) => {
    setIsLoading(true);
    try {
      const expenseData = {
        ...data,
        amount: Number(data.amount),
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(Boolean) : [],
        date: new Date(data.date).toISOString(),
        aiGenerated: aiSuggestion ? {
          category: true,
          subcategory: !!aiSuggestion.subcategory,
          confidence: aiSuggestion.confidence,
        } : {
          category: false,
          subcategory: false,
          confidence: 0,
        },
      };

      const response = await expensesAPI.createExpense(expenseData);

      if (response.success) {
        toast.success('Expense added successfully!');
        reset();
        setAiSuggestion(null);
        onSuccess();
        onClose();
      } else {
        toast.error(response.message || 'Failed to add expense');
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to add expense';
      toast.error(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <span className="text-primary-600 mr-2 text-xl">₹</span>
            Add New Expense
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Amount *
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 font-medium">₹</span>
              <input
                {...register('amount', {
                  required: 'Amount is required',
                  min: { value: 0.01, message: 'Amount must be greater than 0' },
                })}
                type="number"
                step="0.01"
                className="input pl-8"
                placeholder="0.00"
              />
            </div>
            {errors.amount && (
              <p className="mt-1 text-sm text-red-600">{errors.amount.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description *
            </label>
            <div className="flex space-x-2">
              <input
                {...register('description', {
                  required: 'Description is required',
                  maxLength: { value: 200, message: 'Description must be less than 200 characters' },
                })}
                type="text"
                className="input flex-1"
                placeholder="e.g., Lunch at Italian restaurant"
              />
              <button
                type="button"
                onClick={handleAICategorization}
                disabled={isCategorizingAI || !description}
                className="btn btn-secondary flex items-center px-3"
                title="AI Categorize"
              >
                <Brain className={`h-4 w-4 ${isCategorizingAI ? 'animate-spin' : ''}`} />
              </button>
            </div>
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
            {aiSuggestion && (
              <p className="mt-1 text-sm text-blue-600">
                AI suggests: {aiSuggestion.category} ({Math.round(aiSuggestion.confidence * 100)}% confidence)
              </p>
            )}
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category *
            </label>
            <select
              {...register('category', { required: 'Category is required' })}
              className="input"
            >
              <option value="">Select a category</option>
              {EXPENSE_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
            )}
          </div>

          {/* Subcategory */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Subcategory
            </label>
            <input
              {...register('subcategory')}
              type="text"
              className="input"
              placeholder="e.g., Restaurant, Groceries"
            />
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                {...register('date', { required: 'Date is required' })}
                type="date"
                className="input pl-10"
              />
            </div>
            {errors.date && (
              <p className="mt-1 text-sm text-red-600">{errors.date.message}</p>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Payment Method *
            </label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <select
                {...register('paymentMethod', { required: 'Payment method is required' })}
                className="input pl-10"
              >
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="digital_wallet">Digital Wallet</option>
                <option value="other">Other</option>
              </select>
            </div>
            {errors.paymentMethod && (
              <p className="mt-1 text-sm text-red-600">{errors.paymentMethod.message}</p>
            )}
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags
            </label>
            <div className="relative">
              <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                {...register('tags')}
                type="text"
                className="input pl-10"
                placeholder="e.g., lunch, work, italian (comma separated)"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes
            </label>
            <textarea
              {...register('notes')}
              rows={3}
              className="input resize-none"
              placeholder="Additional notes..."
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn btn-primary flex-1 flex items-center justify-center"
            >
              {isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                'Add Expense'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
