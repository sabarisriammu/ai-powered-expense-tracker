import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User';
import Expense from '../models/Expense';

// Load environment variables
dotenv.config();

const resetDemo = async () => {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Delete existing demo user and expenses
    await User.deleteOne({ email: 'demo@example.com' });
    await Expense.deleteMany({ userId: { $exists: true } }); // Delete all expenses for safety
    console.log('🗑️  Deleted existing demo data');

    // Create new demo user (password will be hashed by the model)
    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@example.com',
      password: 'Demo123!',
      preferences: {
        currency: 'INR',
        defaultCategory: 'Other',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
        },
      },
    });

    console.log('✅ Demo user created');

    // Create sample expenses (amounts in Indian Rupees)
    const sampleExpenses = [
      {
        userId: demoUser._id,
        amount: 450.00,
        description: 'Lunch at South Indian restaurant',
        category: 'Food & Dining',
        subcategory: 'Restaurant',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        paymentMethod: 'credit_card',
        tags: ['lunch', 'south-indian'],
        aiGenerated: {
          category: true,
          subcategory: true,
          confidence: 0.95,
        },
      },
      {
        userId: demoUser._id,
        amount: 2500.00,
        description: 'Petrol fill-up',
        category: 'Transportation',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        paymentMethod: 'debit_card',
        tags: ['petrol', 'car'],
        aiGenerated: {
          category: true,
          subcategory: false,
          confidence: 0.92,
        },
      },
      {
        userId: demoUser._id,
        amount: 1200.00,
        description: 'Monthly broadband bill',
        category: 'Bills & Utilities',
        subcategory: 'Internet',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        paymentMethod: 'bank_transfer',
        tags: ['monthly', 'internet'],
        isRecurring: true,
        recurringPattern: {
          frequency: 'monthly',
          interval: 1,
        },
        aiGenerated: {
          category: true,
          subcategory: true,
          confidence: 0.98,
        },
      },
      {
        userId: demoUser._id,
        amount: 199.00,
        description: 'Netflix subscription',
        category: 'Entertainment',
        subcategory: 'Streaming',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        paymentMethod: 'credit_card',
        tags: ['subscription', 'streaming'],
        isRecurring: true,
        recurringPattern: {
          frequency: 'monthly',
          interval: 1,
        },
        aiGenerated: {
          category: true,
          subcategory: true,
          confidence: 0.99,
        },
      },
      {
        userId: demoUser._id,
        amount: 3500.00,
        description: 'Grocery shopping at Big Bazaar',
        category: 'Food & Dining',
        subcategory: 'Groceries',
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        paymentMethod: 'debit_card',
        tags: ['groceries', 'weekly'],
        aiGenerated: {
          category: true,
          subcategory: true,
          confidence: 0.94,
        },
      },
    ];

    await Expense.insertMany(sampleExpenses);
    console.log('✅ Sample expenses created');

    console.log('\n🎉 Demo data reset successfully!');
    console.log('📧 Demo email: demo@example.com');
    console.log('🔑 Demo password: Demo123!');

  } catch (error) {
    console.error('❌ Error resetting demo data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('📦 Database connection closed');
  }
};

// Run the reset function
resetDemo();
