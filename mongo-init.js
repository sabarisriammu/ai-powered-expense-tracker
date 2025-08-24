// MongoDB initialization script
db = db.getSiblingDB('expense-tracker');

// Create collections
db.createCollection('users');
db.createCollection('expenses');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.expenses.createIndex({ "userId": 1, "date": -1 });
db.expenses.createIndex({ "userId": 1, "category": 1 });
db.expenses.createIndex({ "userId": 1, "createdAt": -1 });

print('Database initialized successfully!');
