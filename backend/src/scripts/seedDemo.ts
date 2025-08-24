import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User';
import Expense from '../models/Expense';

// Load environment variables
dotenv.config();

const seedDemo = async () => {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/expense-tracker';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Check if demo user already exists
    const existingUser = await User.findOne({ email: 'demo@example.com' });
    if (existingUser) {
      console.log('ℹ️  Demo user already exists');
      return;
    }

    // Create demo user
    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@example.com',
      password: 'Demo123!',
      preferences: {
        currency: 'USD',
        defaultCategory: 'Other',
        notifications: {
          email: true,
          push: true,
          budgetAlerts: true,
        },
      },
    });

    console.log('✅ Demo user created');

    // Create sample expenses
    const sampleExpenses = [
      {
        userId: demoUser._id,
        amount: 25.50,
        description: 'Lunch at Italian restaurant',
        category: 'Food & Dining',
        subcategory: 'Restaurant',
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        paymentMethod: 'credit_card',
        tags: ['lunch', 'italian'],
        aiGenerated: {
          category: true,
          subcategory: true,
          confidence: 0.95,
        },
      },
      {
        userId: demoUser._id,
        amount: 45.00,
        description: 'Gas station fill-up',
        category: 'Transportation',
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        paymentMethod: 'debit_card',
        tags: ['gas', 'car'],
        aiGenerated: {
          category: true,
          subcategory: false,
          confidence: 0.92,
        },
      },
      {
        userId: demoUser._id,
        amount: 120.00,
        description: 'Monthly internet bill',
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
        amount: 15.99,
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
        amount: 85.30,
        description: 'Grocery shopping at Whole Foods',
        category: 'Food & Dining',
        subcategory: 'Groceries',
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        paymentMethod: 'debit_card',
        tags: ['groceries', 'organic'],
        aiGenerated: {
          category: true,
          subcategory: true,
          confidence: 0.94,
        },
      },
    ];

    await Expense.insertMany(sampleExpenses);
    console.log('✅ Sample expenses created');

    console.log('\n🎉 Demo data seeded successfully!');
    console.log('📧 Demo email: demo@example.com');
    console.log('🔑 Demo password: Demo123!');

  } catch (error) {
    console.error('❌ Error seeding demo data:', error);
  } finally {
    await mongoose.connection.close();
    console.log('📦 Database connection closed');
  }
};

// Run the seed function
seedDemo();
