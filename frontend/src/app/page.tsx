import Link from 'next/link'
import { PlusCircle, TrendingUp, Brain, Shield } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Brain className="h-8 w-8 text-primary-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">AI Expense Tracker</h1>
            </div>
            <div className="flex space-x-4">
              <Link href="/auth/login" className="btn btn-secondary">
                Sign In
              </Link>
              <Link href="/auth/register" className="btn btn-primary">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
            Smart Expense Tracking
            <span className="block text-primary-600">Powered by AI</span>
          </h2>
          <p className="mt-6 max-w-2xl mx-auto text-xl text-gray-600">
            Automatically categorize your expenses, get intelligent insights, and take control of your finances with our AI-powered expense tracker.
          </p>
          <div className="mt-10">
            <Link href="/auth/register" className="btn btn-primary text-lg px-8 py-3">
              Start Tracking Now
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="mt-20">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="card text-center">
              <div className="flex justify-center">
                <Brain className="h-12 w-12 text-primary-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">AI Categorization</h3>
              <p className="mt-2 text-gray-600">
                Automatically categorize your expenses using advanced AI algorithms. No more manual sorting.
              </p>
            </div>

            <div className="card text-center">
              <div className="flex justify-center">
                <TrendingUp className="h-12 w-12 text-success-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">Smart Insights</h3>
              <p className="mt-2 text-gray-600">
                Get personalized insights about your spending patterns and receive recommendations to save money.
              </p>
            </div>

            <div className="card text-center">
              <div className="flex justify-center">
                <Shield className="h-12 w-12 text-indigo-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-gray-900">Secure & Private</h3>
              <p className="mt-2 text-gray-600">
                Your financial data is encrypted and secure. We prioritize your privacy and data protection.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-20 bg-primary-600 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold text-white">Ready to take control of your finances?</h3>
          <p className="mt-4 text-primary-100">
            Join thousands of users who are already saving money with AI-powered expense tracking.
          </p>
          <div className="mt-6">
            <Link href="/auth/register" className="btn bg-white text-primary-600 hover:bg-gray-100">
              Get Started for Free
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2024 AI Expense Tracker. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
