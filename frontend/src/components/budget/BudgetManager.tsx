'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { 
  Target, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Plus,
  Edit,
  Trash2
} from 'lucide-react';
import { EXPENSE_CATEGORIES } from '@/types';
import { formatCurrency } from '@/lib/utils';

interface Budget {
  id: string;
  category: string;
  amount: number;
  spent: number;
  period: 'monthly' | 'weekly';
  createdAt: string;
}

interface BudgetManagerProps {
  expenses: any[];
}

export default function BudgetManager({ expenses }: BudgetManagerProps) {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isAddingBudget, setIsAddingBudget] = useState(false);
  const [newBudget, setNewBudget] = useState({
    category: '',
    amount: '',
    period: 'monthly' as 'monthly' | 'weekly',
  });

  useEffect(() => {
    // Load budgets from localStorage
    const savedBudgets = localStorage.getItem('budgets');
    if (savedBudgets) {
      setBudgets(JSON.parse(savedBudgets));
    }
  }, []);

  useEffect(() => {
    // Calculate spent amounts for each budget
    const updatedBudgets = budgets.map(budget => {
      const categoryExpenses = expenses.filter(exp => exp.category === budget.category);
      const now = new Date();
      const periodStart = budget.period === 'monthly' 
        ? new Date(now.getFullYear(), now.getMonth(), 1)
        : new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const spent = categoryExpenses
        .filter(exp => new Date(exp.date) >= periodStart)
        .reduce((sum, exp) => sum + exp.amount, 0);

      return { ...budget, spent };
    });

    setBudgets(updatedBudgets);
    localStorage.setItem('budgets', JSON.stringify(updatedBudgets));
  }, [expenses]);

  const addBudget = () => {
    if (!newBudget.category || !newBudget.amount) {
      toast.error('Please fill all fields');
      return;
    }

    const budget: Budget = {
      id: Date.now().toString(),
      category: newBudget.category,
      amount: parseFloat(newBudget.amount),
      spent: 0,
      period: newBudget.period,
      createdAt: new Date().toISOString(),
    };

    const updatedBudgets = [...budgets, budget];
    setBudgets(updatedBudgets);
    localStorage.setItem('budgets', JSON.stringify(updatedBudgets));
    
    setNewBudget({ category: '', amount: '', period: 'monthly' });
    setIsAddingBudget(false);
    toast.success('Budget added successfully!');
  };

  const deleteBudget = (id: string) => {
    const updatedBudgets = budgets.filter(b => b.id !== id);
    setBudgets(updatedBudgets);
    localStorage.setItem('budgets', JSON.stringify(updatedBudgets));
    toast.success('Budget deleted');
  };

  const getBudgetStatus = (budget: Budget) => {
    const percentage = (budget.spent / budget.amount) * 100;
    
    if (percentage >= 100) {
      return { status: 'exceeded', color: 'text-red-600', bgColor: 'bg-red-100', icon: AlertTriangle };
    } else if (percentage >= 80) {
      return { status: 'warning', color: 'text-yellow-600', bgColor: 'bg-yellow-100', icon: AlertTriangle };
    } else {
      return { status: 'good', color: 'text-green-600', bgColor: 'bg-green-100', icon: CheckCircle };
    }
  };

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Target className="h-5 w-5 mr-2 text-primary-600" />
          Budget Management
        </h3>
        <button
          onClick={() => setIsAddingBudget(true)}
          className="btn btn-primary btn-sm flex items-center"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Budget
        </button>
      </div>

      {/* Add Budget Form */}
      {isAddingBudget && (
        <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <h4 className="font-medium text-gray-900 mb-3">Add New Budget</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={newBudget.category}
              onChange={(e) => setNewBudget({ ...newBudget, category: e.target.value })}
              className="input"
            >
              <option value="">Select Category</option>
              {EXPENSE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">₹</span>
              <input
                type="number"
                value={newBudget.amount}
                onChange={(e) => setNewBudget({ ...newBudget, amount: e.target.value })}
                placeholder="Budget amount"
                className="input pl-8"
              />
            </div>
            
            <select
              value={newBudget.period}
              onChange={(e) => setNewBudget({ ...newBudget, period: e.target.value as 'monthly' | 'weekly' })}
              className="input"
            >
              <option value="monthly">Monthly</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          
          <div className="flex space-x-2 mt-3">
            <button onClick={addBudget} className="btn btn-primary btn-sm">
              Add Budget
            </button>
            <button 
              onClick={() => setIsAddingBudget(false)} 
              className="btn btn-secondary btn-sm"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Budget List */}
      {budgets.length === 0 ? (
        <div className="text-center py-8">
          <Target className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600">No budgets set yet. Add your first budget to start tracking!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {budgets.map(budget => {
            const { status, color, bgColor, icon: StatusIcon } = getBudgetStatus(budget);
            const percentage = Math.min((budget.spent / budget.amount) * 100, 100);
            
            return (
              <div key={budget.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${bgColor}`}>
                      <StatusIcon className={`h-4 w-4 ${color}`} />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{budget.category}</h4>
                      <p className="text-sm text-gray-500 capitalize">{budget.period} budget</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => deleteBudget(budget.id)}
                      className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      Spent: {formatCurrency(budget.spent)}
                    </span>
                    <span className="text-gray-600">
                      Budget: {formatCurrency(budget.amount)}
                    </span>
                  </div>
                  
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        percentage >= 100 ? 'bg-red-500' :
                        percentage >= 80 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  
                  <div className="flex justify-between text-xs">
                    <span className={`font-medium ${color}`}>
                      {percentage.toFixed(1)}% used
                    </span>
                    <span className="text-gray-500">
                      {formatCurrency(budget.amount - budget.spent)} remaining
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
