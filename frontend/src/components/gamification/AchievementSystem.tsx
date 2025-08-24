'use client';

import { useState, useEffect } from 'react';
import { 
  Trophy, 
  Star, 
  Target, 
  Zap, 
  Award,
  TrendingUp,
  Calendar,
  Brain,
  Shield,
  Crown
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'tracking' | 'budgeting' | 'savings' | 'consistency' | 'ai';
  difficulty: 'bronze' | 'silver' | 'gold' | 'platinum';
  points: number;
  unlocked: boolean;
  unlockedAt?: Date;
  progress: number;
  maxProgress: number;
}

interface GamificationStats {
  totalPoints: number;
  level: number;
  nextLevelPoints: number;
  streak: number;
  achievements: Achievement[];
}

interface AchievementSystemProps {
  expenses: any[];
  budgets: any[];
}

export default function AchievementSystem({ expenses, budgets }: AchievementSystemProps) {
  const [stats, setStats] = useState<GamificationStats>({
    totalPoints: 0,
    level: 1,
    nextLevelPoints: 100,
    streak: 0,
    achievements: []
  });
  const [showCelebration, setShowCelebration] = useState<Achievement | null>(null);

  useEffect(() => {
    calculateAchievements();
  }, [expenses, budgets]);

  const calculateAchievements = () => {
    const achievements: Achievement[] = [
      // Tracking Achievements
      {
        id: 'first-expense',
        title: 'Getting Started',
        description: 'Add your first expense',
        icon: '🎯',
        category: 'tracking',
        difficulty: 'bronze',
        points: 10,
        unlocked: expenses.length >= 1,
        progress: Math.min(expenses.length, 1),
        maxProgress: 1
      },
      {
        id: 'expense-tracker',
        title: 'Expense Tracker',
        description: 'Track 10 expenses',
        icon: '📊',
        category: 'tracking',
        difficulty: 'bronze',
        points: 25,
        unlocked: expenses.length >= 10,
        progress: Math.min(expenses.length, 10),
        maxProgress: 10
      },
      {
        id: 'expense-master',
        title: 'Expense Master',
        description: 'Track 50 expenses',
        icon: '🏆',
        category: 'tracking',
        difficulty: 'silver',
        points: 100,
        unlocked: expenses.length >= 50,
        progress: Math.min(expenses.length, 50),
        maxProgress: 50
      },
      {
        id: 'expense-legend',
        title: 'Expense Legend',
        description: 'Track 100 expenses',
        icon: '👑',
        category: 'tracking',
        difficulty: 'gold',
        points: 250,
        unlocked: expenses.length >= 100,
        progress: Math.min(expenses.length, 100),
        maxProgress: 100
      },

      // Budgeting Achievements
      {
        id: 'first-budget',
        title: 'Budget Beginner',
        description: 'Set your first budget',
        icon: '🎯',
        category: 'budgeting',
        difficulty: 'bronze',
        points: 20,
        unlocked: budgets.length >= 1,
        progress: Math.min(budgets.length, 1),
        maxProgress: 1
      },
      {
        id: 'budget-keeper',
        title: 'Budget Keeper',
        description: 'Stay within budget for 3 categories',
        icon: '🛡️',
        category: 'budgeting',
        difficulty: 'silver',
        points: 75,
        unlocked: budgets.filter(b => b.spent <= b.amount).length >= 3,
        progress: Math.min(budgets.filter(b => b.spent <= b.amount).length, 3),
        maxProgress: 3
      },
      {
        id: 'budget-master',
        title: 'Budget Master',
        description: 'Stay within budget for all categories',
        icon: '💎',
        category: 'budgeting',
        difficulty: 'gold',
        points: 150,
        unlocked: budgets.length > 0 && budgets.every(b => b.spent <= b.amount),
        progress: budgets.length > 0 ? budgets.filter(b => b.spent <= b.amount).length : 0,
        maxProgress: Math.max(budgets.length, 1)
      },

      // AI Achievements
      {
        id: 'ai-assisted',
        title: 'AI Assistant',
        description: 'Use AI categorization 5 times',
        icon: '🤖',
        category: 'ai',
        difficulty: 'bronze',
        points: 30,
        unlocked: expenses.filter(e => e.aiGenerated?.category).length >= 5,
        progress: Math.min(expenses.filter(e => e.aiGenerated?.category).length, 5),
        maxProgress: 5
      },
      {
        id: 'ai-expert',
        title: 'AI Expert',
        description: 'Use AI categorization 25 times',
        icon: '🧠',
        category: 'ai',
        difficulty: 'silver',
        points: 100,
        unlocked: expenses.filter(e => e.aiGenerated?.category).length >= 25,
        progress: Math.min(expenses.filter(e => e.aiGenerated?.category).length, 25),
        maxProgress: 25
      },

      // Consistency Achievements
      {
        id: 'weekly-tracker',
        title: 'Weekly Tracker',
        description: 'Track expenses for 7 consecutive days',
        icon: '📅',
        category: 'consistency',
        difficulty: 'bronze',
        points: 40,
        unlocked: calculateStreak() >= 7,
        progress: Math.min(calculateStreak(), 7),
        maxProgress: 7
      },
      {
        id: 'monthly-champion',
        title: 'Monthly Champion',
        description: 'Track expenses for 30 consecutive days',
        icon: '🏅',
        category: 'consistency',
        difficulty: 'gold',
        points: 200,
        unlocked: calculateStreak() >= 30,
        progress: Math.min(calculateStreak(), 30),
        maxProgress: 30
      },

      // Savings Achievements
      {
        id: 'penny-saver',
        title: 'Penny Saver',
        description: 'Save ₹1,000 from your budget',
        icon: '💰',
        category: 'savings',
        difficulty: 'bronze',
        points: 50,
        unlocked: calculateSavings() >= 1000,
        progress: Math.min(calculateSavings(), 1000),
        maxProgress: 1000
      },
      {
        id: 'savings-master',
        title: 'Savings Master',
        description: 'Save ₹5,000 from your budget',
        icon: '💎',
        category: 'savings',
        difficulty: 'gold',
        points: 200,
        unlocked: calculateSavings() >= 5000,
        progress: Math.min(calculateSavings(), 5000),
        maxProgress: 5000
      }
    ];

    // Calculate total points and level
    const unlockedAchievements = achievements.filter(a => a.unlocked);
    const totalPoints = unlockedAchievements.reduce((sum, a) => sum + a.points, 0);
    const level = Math.floor(totalPoints / 100) + 1;
    const nextLevelPoints = level * 100;
    const streak = calculateStreak();

    // Check for newly unlocked achievements
    const previousStats = stats;
    const newlyUnlocked = achievements.filter(a => 
      a.unlocked && !previousStats.achievements.find(pa => pa.id === a.id && pa.unlocked)
    );

    if (newlyUnlocked.length > 0) {
      setShowCelebration(newlyUnlocked[0]);
      setTimeout(() => setShowCelebration(null), 3000);
    }

    setStats({
      totalPoints,
      level,
      nextLevelPoints,
      streak,
      achievements
    });
  };

  const calculateStreak = (): number => {
    if (expenses.length === 0) return 0;

    const sortedExpenses = expenses
      .map(e => new Date(e.date).toDateString())
      .filter((date, index, arr) => arr.indexOf(date) === index)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    let streak = 0;
    let currentDate = new Date();

    for (const expenseDate of sortedExpenses) {
      const expDate = new Date(expenseDate);
      const diffDays = Math.floor((currentDate.getTime() - expDate.getTime()) / (1000 * 60 * 60 * 24));

      if (diffDays === streak) {
        streak++;
        currentDate = expDate;
      } else {
        break;
      }
    }

    return streak;
  };

  const calculateSavings = (): number => {
    return budgets.reduce((total, budget) => {
      const saved = Math.max(0, budget.amount - budget.spent);
      return total + saved;
    }, 0);
  };

  const getDifficultyColor = (difficulty: Achievement['difficulty']) => {
    switch (difficulty) {
      case 'bronze':
        return 'text-orange-600 bg-orange-100';
      case 'silver':
        return 'text-gray-600 bg-gray-100';
      case 'gold':
        return 'text-yellow-600 bg-yellow-100';
      case 'platinum':
        return 'text-purple-600 bg-purple-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: Achievement['category']) => {
    switch (category) {
      case 'tracking':
        return <Target className="h-4 w-4" />;
      case 'budgeting':
        return <Shield className="h-4 w-4" />;
      case 'savings':
        return <TrendingUp className="h-4 w-4" />;
      case 'consistency':
        return <Calendar className="h-4 w-4" />;
      case 'ai':
        return <Brain className="h-4 w-4" />;
      default:
        return <Star className="h-4 w-4" />;
    }
  };

  const progressPercentage = ((stats.totalPoints % 100) / 100) * 100;

  return (
    <div className="space-y-6">
      {/* Celebration Modal */}
      {showCelebration && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 text-center max-w-sm mx-4 animate-bounce">
            <div className="text-6xl mb-4">{showCelebration.icon}</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Achievement Unlocked!
            </h3>
            <p className="text-lg font-medium text-primary-600 mb-2">
              {showCelebration.title}
            </p>
            <p className="text-gray-600 mb-4">
              {showCelebration.description}
            </p>
            <div className="flex items-center justify-center">
              <Star className="h-5 w-5 text-yellow-500 mr-1" />
              <span className="font-bold text-yellow-600">
                +{showCelebration.points} points
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Level Progress */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <Crown className="h-6 w-6 text-yellow-500 mr-2" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Level {stats.level}
              </h3>
              <p className="text-sm text-gray-600">
                {stats.totalPoints} / {stats.nextLevelPoints} points
              </p>
            </div>
          </div>
          <div className="text-right">
            <div className="flex items-center text-orange-500 mb-1">
              <Zap className="h-4 w-4 mr-1" />
              <span className="font-medium">{stats.streak} day streak</span>
            </div>
            <p className="text-xs text-gray-500">Keep it up!</p>
          </div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-gradient-to-r from-primary-500 to-primary-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Trophy className="h-5 w-5 mr-2 text-yellow-500" />
          Achievements
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {stats.achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={`p-4 rounded-lg border-2 transition-all ${
                achievement.unlocked
                  ? 'border-green-200 bg-green-50'
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">{achievement.icon}</span>
                  <div>
                    <h4 className={`font-medium ${
                      achievement.unlocked ? 'text-gray-900' : 'text-gray-500'
                    }`}>
                      {achievement.title}
                    </h4>
                    <p className={`text-sm ${
                      achievement.unlocked ? 'text-gray-600' : 'text-gray-400'
                    }`}>
                      {achievement.description}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-col items-end">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(achievement.difficulty)}`}>
                    {achievement.difficulty}
                  </span>
                  <div className="flex items-center mt-1">
                    {getCategoryIcon(achievement.category)}
                    <span className="text-xs text-gray-500 ml-1">
                      {achievement.points}pts
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Progress Bar */}
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>Progress</span>
                  <span>{achievement.progress}/{achievement.maxProgress}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      achievement.unlocked ? 'bg-green-500' : 'bg-gray-400'
                    }`}
                    style={{ 
                      width: `${(achievement.progress / achievement.maxProgress) * 100}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
