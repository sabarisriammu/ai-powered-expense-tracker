import mongoose, { Document, Schema } from 'mongoose';

export interface IExpense extends Document {
  _id: string;
  userId: mongoose.Types.ObjectId;
  amount: number;
  description: string;
  category: string;
  subcategory?: string;
  date: Date;
  paymentMethod: 'cash' | 'credit_card' | 'debit_card' | 'bank_transfer' | 'digital_wallet' | 'other';
  tags: string[];
  receipt?: {
    url: string;
    filename: string;
  };
  location?: {
    name: string;
    address: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  isRecurring: boolean;
  recurringPattern?: {
    frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    interval: number; // e.g., every 2 weeks
    endDate?: Date;
  };
  aiGenerated: {
    category: boolean;
    subcategory: boolean;
    confidence: number; // 0-1 scale
  };
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true,
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be greater than 0'],
    validate: {
      validator: function(value: number) {
        return Number.isFinite(value) && value > 0;
      },
      message: 'Amount must be a valid positive number',
    },
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [200, 'Description cannot be more than 200 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Food & Dining',
      'Transportation',
      'Shopping',
      'Entertainment',
      'Bills & Utilities',
      'Healthcare',
      'Education',
      'Travel',
      'Business',
      'Personal Care',
      'Gifts & Donations',
      'Investments',
      'Insurance',
      'Taxes',
      'Other',
    ],
    index: true,
  },
  subcategory: {
    type: String,
    trim: true,
    maxlength: [50, 'Subcategory cannot be more than 50 characters'],
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    index: true,
  },
  paymentMethod: {
    type: String,
    required: [true, 'Payment method is required'],
    enum: ['cash', 'credit_card', 'debit_card', 'bank_transfer', 'digital_wallet', 'other'],
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot be more than 30 characters'],
  }],
  receipt: {
    url: String,
    filename: String,
  },
  location: {
    name: {
      type: String,
      trim: true,
      maxlength: [100, 'Location name cannot be more than 100 characters'],
    },
    address: {
      type: String,
      trim: true,
      maxlength: [200, 'Address cannot be more than 200 characters'],
    },
    coordinates: {
      latitude: {
        type: Number,
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90'],
      },
      longitude: {
        type: Number,
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180'],
      },
    },
  },
  isRecurring: {
    type: Boolean,
    default: false,
  },
  recurringPattern: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'yearly'],
    },
    interval: {
      type: Number,
      min: [1, 'Interval must be at least 1'],
      max: [365, 'Interval cannot be more than 365'],
    },
    endDate: Date,
  },
  aiGenerated: {
    category: {
      type: Boolean,
      default: false,
    },
    subcategory: {
      type: Boolean,
      default: false,
    },
    confidence: {
      type: Number,
      min: [0, 'Confidence must be between 0 and 1'],
      max: [1, 'Confidence must be between 0 and 1'],
      default: 0,
    },
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [500, 'Notes cannot be more than 500 characters'],
  },
}, {
  timestamps: true,
});

// Compound indexes for efficient queries
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, category: 1 });
expenseSchema.index({ userId: 1, createdAt: -1 });

// Validate recurring pattern
expenseSchema.pre('save', function (next) {
  if (this.isRecurring && !this.recurringPattern?.frequency) {
    return next(new Error('Recurring pattern frequency is required for recurring expenses'));
  }
  if (!this.isRecurring) {
    this.recurringPattern = undefined;
  }
  next();
});

const Expense = mongoose.model<IExpense>('Expense', expenseSchema);

export default Expense;
