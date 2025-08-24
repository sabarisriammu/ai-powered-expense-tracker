# AI-Powered Expense Tracker

A modern expense tracking application with AI-powered categorization and insights, built with Next.js and Express.js.

## 🌟 Advanced Features

### 🔐 Authentication & Security
- **Secure JWT Authentication** - Login/register with encrypted passwords
- **Session Management** - Automatic token refresh and logout
- **Input Validation** - Comprehensive data validation and sanitization
- **Rate Limiting** - API protection against abuse
- **CORS Protection** - Secure cross-origin requests

### 💰 Expense Management
- **Smart Expense Entry** - Quick and intuitive expense addition
- **AI-Powered Categorization** - Automatic categorization with confidence scores
- **Multiple Payment Methods** - Support for cards, cash, digital wallets
- **Tag System** - Organize expenses with custom tags
- **Bulk Operations** - Edit and delete multiple expenses

### 📊 Advanced Analytics Dashboard
- **Interactive Charts** - Line, bar, and doughnut charts with Chart.js
- **Spending Trends** - Visual representation of spending over time
- **Category Breakdown** - Detailed analysis by expense categories
- **Payment Method Analysis** - Track preferred payment methods
- **Period Comparison** - Compare spending across different time periods

### 🎯 Budget Management System
- **Smart Budgets** - Set monthly/weekly budgets by category
- **Real-time Tracking** - Live budget vs actual spending
- **Alert System** - Notifications when approaching budget limits
- **Visual Progress** - Color-coded progress bars and indicators

### 🔍 Advanced Search & Filters
- **Global Search** - Search across descriptions, notes, and tags
- **Multi-criteria Filters** - Filter by date, amount, category, payment method
- **Quick Filters** - Predefined filters for common searches
- **Sort Options** - Multiple sorting criteria with ascending/descending order

### 📤 Export & Reporting
- **Multiple Formats** - Export to CSV, JSON, and PDF
- **Custom Date Ranges** - Export specific time periods
- **Filtered Exports** - Export only filtered results
- **Printable Reports** - Professional PDF reports for printing

### 🤖 AI-Powered Features
- **Smart Categorization** - OpenAI integration with fallback logic
- **Financial Insights** - Personalized spending advice
- **Pattern Recognition** - Identify spending trends and anomalies
- **Confidence Scoring** - AI confidence levels for categorizations

### ⚙️ User Preferences & Settings
- **Currency Support** - Multiple currencies (₹, $, €, £, etc.)
- **Notification Settings** - Customizable email and budget alerts
- **Theme Preferences** - Personalized user experience
- **Default Categories** - Set preferred default expense categories

### 📱 Modern UI/UX
- **Responsive Design** - Perfect on desktop, tablet, and mobile
- **Smooth Animations** - Polished user interactions
- **Accessibility** - WCAG compliant design
- **Progressive Web App** - Installable on mobile devices

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Chart.js** - Data visualization
- **Axios** - HTTP client

### Backend
- **Express.js** - Node.js web framework
- **TypeScript** - Type safety
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **OpenAI API** - AI categorization

## Project Structure

```
ai-expense-tracker/
├── frontend/          # Next.js frontend application
├── backend/           # Express.js backend API
├── package.json       # Root package.json for workspace
└── README.md         # This file
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local installation or MongoDB Atlas)
- OpenAI API key (optional - for AI features)

### Quick Start

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Set up environment variables:**

   Backend (.env):
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env with your settings
   ```

   Frontend (.env.local):
   ```bash
   cp frontend/.env.local.example frontend/.env.local
   # Edit frontend/.env.local with your settings
   ```

3. **Start MongoDB:**
   ```bash
   # If using local MongoDB
   mongod

   # Or use Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   ```

4. **Seed demo data (optional):**
   ```bash
   cd backend
   npm run seed:demo
   ```

5. **Start development servers:**
   ```bash
   npm run dev
   ```

This will start:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

### Demo Account
- Email: `demo@example.com`
- Password: `Demo123!`

## Environment Variables

### Backend (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=your-jwt-secret
OPENAI_API_KEY=your-openai-api-key
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 🚀 Application Pages & Features

### 📱 **Landing Page** (`/`)
- Modern hero section with feature highlights
- Call-to-action buttons for registration
- Responsive design with gradient backgrounds

### 🔐 **Authentication Pages**
- **Login** (`/auth/login`) - Secure user authentication
- **Register** (`/auth/register`) - User registration with validation
- Password strength validation and security features

### 📊 **Dashboard** (`/dashboard`)
- **Quick Stats Cards** - Total spent, expense count, averages, spending change
- **AI Insights Panel** - Personalized financial recommendations
- **Top Categories** - Visual breakdown of spending categories
- **Recent Expenses List** - Latest transactions with pagination
- **Quick Actions** - Add expense, view analytics buttons

### 📈 **Analytics Page** (`/analytics`)
- **Interactive Charts** - Line charts for trends, bar charts for categories
- **Advanced Filters** - Search and filter expenses by multiple criteria
- **Budget Management** - Set and track category budgets
- **Export Options** - Download data in CSV, JSON, or PDF formats
- **Payment Method Analysis** - Doughnut charts for payment preferences

### ⚙️ **Settings Page** (`/settings`)
- **Profile Management** - Update name, email, and personal info
- **Preferences** - Currency selection, default categories
- **Notifications** - Email alerts, budget notifications
- **Security** - Account deletion and security settings

## 🎯 **Key Technical Achievements**

### **Frontend Excellence**
- ✅ **Next.js 14** with App Router and TypeScript
- ✅ **Responsive Design** with Tailwind CSS
- ✅ **Interactive Charts** using Chart.js/React-Chartjs-2
- ✅ **Form Validation** with React Hook Form
- ✅ **State Management** with React hooks and local storage
- ✅ **API Integration** with Axios and error handling

### **Backend Robustness**
- ✅ **RESTful API** with Express.js and TypeScript
- ✅ **MongoDB Integration** with Mongoose ODM
- ✅ **JWT Authentication** with secure token management
- ✅ **Data Validation** using express-validator
- ✅ **Security Features** - Rate limiting, CORS, helmet
- ✅ **AI Integration** with OpenAI API and fallback logic

### **Advanced Features**
- ✅ **Real-time Budget Tracking** with visual progress indicators
- ✅ **Advanced Search & Filtering** with debounced queries
- ✅ **Multi-format Export** (CSV, JSON, PDF)
- ✅ **AI-Powered Categorization** with confidence scoring
- ✅ **Responsive Charts** with interactive tooltips
- ✅ **Progressive Enhancement** with graceful degradation

## 📊 **API Endpoints**

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update user profile

### Expenses
- `GET /api/expenses` - Get user expenses (with filters)
- `POST /api/expenses` - Create new expense
- `GET /api/expenses/:id` - Get single expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/stats` - Get expense statistics
- `POST /api/expenses/categorize` - AI categorization

### Users
- `GET /api/users/stats` - Get user analytics and insights

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License
