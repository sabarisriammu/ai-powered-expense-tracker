'use client';

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { Download, FileText, Calendar, Filter } from 'lucide-react';
import { expensesAPI } from '@/lib/api';
import { exportToCSV, formatDate } from '@/lib/utils';
import { EXPENSE_CATEGORIES } from '@/types';

interface ExportManagerProps {
  onClose: () => void;
}

export default function ExportManager({ onClose }: ExportManagerProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    category: '',
    format: 'csv',
  });

  const handleExport = async () => {
    setIsExporting(true);
    try {
      // Fetch expenses with filters
      const response = await expensesAPI.getExpenses({
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        category: filters.category || undefined,
        limit: 1000, // Get all expenses
      });

      if (response.success && response.data) {
        const expenses = response.data.expenses;
        
        if (expenses.length === 0) {
          toast.error('No expenses found for the selected criteria');
          return;
        }

        if (filters.format === 'csv') {
          exportToCSV(expenses, 'expenses');
        } else if (filters.format === 'json') {
          exportToJSON(expenses);
        } else if (filters.format === 'pdf') {
          await exportToPDF(expenses);
        }

        toast.success(`Exported ${expenses.length} expenses successfully!`);
        onClose();
      }
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export expenses');
    } finally {
      setIsExporting(false);
    }
  };

  const exportToJSON = (expenses: any[]) => {
    const dataStr = JSON.stringify(expenses, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `expenses_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const exportToPDF = async (expenses: any[]) => {
    // Simple PDF generation using HTML and print
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Expense Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .summary { background: #f5f5f5; padding: 15px; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .amount { text-align: right; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Expense Report</h1>
            <p>Generated on ${formatDate(new Date())}</p>
          </div>
          
          <div class="summary">
            <h3>Summary</h3>
            <p><strong>Total Expenses:</strong> ${expenses.length}</p>
            <p><strong>Total Amount:</strong> ₹${expenses.reduce((sum, exp) => sum + exp.amount, 0).toLocaleString('en-IN')}</p>
            <p><strong>Period:</strong> ${filters.startDate || 'All time'} to ${filters.endDate || 'Present'}</p>
          </div>
          
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Category</th>
                <th>Payment Method</th>
                <th class="amount">Amount (₹)</th>
              </tr>
            </thead>
            <tbody>
              ${expenses.map(exp => `
                <tr>
                  <td>${formatDate(exp.date)}</td>
                  <td>${exp.description}</td>
                  <td>${exp.category}</td>
                  <td>${exp.paymentMethod.replace('_', ' ')}</td>
                  <td class="amount">₹${exp.amount.toLocaleString('en-IN')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Download className="h-5 w-5 mr-2 text-primary-600" />
            Export Expenses
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ×
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="h-4 w-4 inline mr-1" />
              Date Range
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                className="input"
                placeholder="Start date"
              />
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                className="input"
                placeholder="End date"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Filter className="h-4 w-4 inline mr-1" />
              Category (Optional)
            </label>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="input"
            >
              <option value="">All Categories</option>
              {EXPENSE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Export Format */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="h-4 w-4 inline mr-1" />
              Export Format
            </label>
            <div className="space-y-2">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="csv"
                  checked={filters.format === 'csv'}
                  onChange={(e) => setFilters({ ...filters, format: e.target.value })}
                  className="mr-2"
                />
                CSV (Excel compatible)
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="json"
                  checked={filters.format === 'json'}
                  onChange={(e) => setFilters({ ...filters, format: e.target.value })}
                  className="mr-2"
                />
                JSON (Data format)
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="pdf"
                  checked={filters.format === 'pdf'}
                  onChange={(e) => setFilters({ ...filters, format: e.target.value })}
                  className="mr-2"
                />
                PDF (Printable report)
              </label>
            </div>
          </div>

          {/* Export Button */}
          <div className="flex space-x-3 pt-4">
            <button
              onClick={onClose}
              className="btn btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="btn btn-primary flex-1 flex items-center justify-center"
            >
              {isExporting ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
