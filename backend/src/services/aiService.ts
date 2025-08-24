import OpenAI from 'openai';

interface CategoryResult {
  category: string;
  subcategory?: string;
  confidence: number;
}

class AIService {
  private openai: OpenAI | null = null;

  constructor() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    } else {
      console.warn('⚠️  OpenAI API key not provided. AI categorization will use fallback logic.');
    }
  }

  async categorizeExpense(description: string, amount?: number): Promise<CategoryResult> {
    // If OpenAI is not available, use fallback categorization
    if (!this.openai) {
      return this.fallbackCategorization(description, amount);
    }

    try {
      const prompt = this.buildCategorizationPrompt(description, amount);
      
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an AI assistant that categorizes expenses. You must respond with valid JSON only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 150,
        temperature: 0.1,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      const result = JSON.parse(content);
      
      // Validate the response
      if (!this.isValidCategory(result.category)) {
        throw new Error('Invalid category returned by AI');
      }

      return {
        category: result.category,
        subcategory: result.subcategory || undefined,
        confidence: Math.min(Math.max(result.confidence || 0.5, 0), 1),
      };
    } catch (error) {
      console.error('OpenAI categorization error:', error);
      // Fall back to rule-based categorization
      return this.fallbackCategorization(description, amount);
    }
  }

  private buildCategorizationPrompt(description: string, amount?: number): string {
    const categories = [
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
    ];

    return `
Categorize this expense into one of the following categories: ${categories.join(', ')}.

Expense description: "${description}"
${amount ? `Amount: $${amount}` : ''}

Respond with valid JSON in this exact format:
{
  "category": "exact category name from the list",
  "subcategory": "optional specific subcategory",
  "confidence": 0.95
}

Rules:
- Use exact category names from the provided list
- Confidence should be between 0 and 1
- Subcategory is optional but helpful for specificity
- Consider the description and amount to make the best categorization
`;
  }

  private fallbackCategorization(description: string, amount?: number): CategoryResult {
    const desc = description.toLowerCase();
    
    // Rule-based categorization patterns
    const patterns = [
      { keywords: ['restaurant', 'food', 'lunch', 'dinner', 'breakfast', 'coffee', 'pizza', 'burger'], category: 'Food & Dining', confidence: 0.8 },
      { keywords: ['gas', 'fuel', 'uber', 'taxi', 'bus', 'train', 'parking', 'metro'], category: 'Transportation', confidence: 0.8 },
      { keywords: ['amazon', 'store', 'shopping', 'clothes', 'shoes', 'electronics'], category: 'Shopping', confidence: 0.7 },
      { keywords: ['movie', 'cinema', 'concert', 'game', 'entertainment', 'netflix'], category: 'Entertainment', confidence: 0.8 },
      { keywords: ['electric', 'water', 'internet', 'phone', 'utility', 'bill'], category: 'Bills & Utilities', confidence: 0.9 },
      { keywords: ['doctor', 'hospital', 'pharmacy', 'medicine', 'health'], category: 'Healthcare', confidence: 0.9 },
      { keywords: ['school', 'university', 'course', 'book', 'education'], category: 'Education', confidence: 0.8 },
      { keywords: ['hotel', 'flight', 'travel', 'vacation', 'trip'], category: 'Travel', confidence: 0.8 },
      { keywords: ['office', 'business', 'meeting', 'conference'], category: 'Business', confidence: 0.7 },
      { keywords: ['haircut', 'salon', 'spa', 'cosmetics'], category: 'Personal Care', confidence: 0.8 },
      { keywords: ['gift', 'donation', 'charity'], category: 'Gifts & Donations', confidence: 0.8 },
      { keywords: ['stock', 'investment', 'mutual fund'], category: 'Investments', confidence: 0.9 },
      { keywords: ['insurance', 'premium'], category: 'Insurance', confidence: 0.9 },
      { keywords: ['tax', 'irs'], category: 'Taxes', confidence: 0.9 },
    ];

    for (const pattern of patterns) {
      if (pattern.keywords.some(keyword => desc.includes(keyword))) {
        return {
          category: pattern.category,
          confidence: pattern.confidence,
        };
      }
    }

    // Default category
    return {
      category: 'Other',
      confidence: 0.3,
    };
  }

  private isValidCategory(category: string): boolean {
    const validCategories = [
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
    ];

    return validCategories.includes(category);
  }

  async generateInsights(expenses: any[]): Promise<string[]> {
    if (!this.openai || expenses.length === 0) {
      return this.fallbackInsights(expenses);
    }

    try {
      // Prepare expense summary for AI
      const summary = this.prepareExpenseSummary(expenses);
      
      const prompt = `
Analyze these expense patterns and provide 3-5 actionable financial insights:

${summary}

Provide insights as a JSON array of strings, focusing on:
- Spending patterns and trends
- Areas where money could be saved
- Budget recommendations
- Unusual spending behaviors

Respond with valid JSON only: ["insight 1", "insight 2", "insight 3"]
`;

      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a financial advisor AI that provides actionable spending insights.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 300,
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      return JSON.parse(content);
    } catch (error) {
      console.error('OpenAI insights error:', error);
      return this.fallbackInsights(expenses);
    }
  }

  private prepareExpenseSummary(expenses: any[]): string {
    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const categoryTotals: { [key: string]: number } = {};
    
    expenses.forEach(exp => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    const topCategories = Object.entries(categoryTotals)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);

    return `
Total expenses: $${totalAmount.toFixed(2)}
Number of transactions: ${expenses.length}
Top spending categories:
${topCategories.map(([cat, amount]) => `- ${cat}: $${amount.toFixed(2)}`).join('\n')}
`;
  }

  private fallbackInsights(expenses: any[]): string[] {
    if (expenses.length === 0) {
      return ['Start tracking your expenses to get personalized insights!'];
    }

    const insights: string[] = [];
    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    const avgExpense = totalAmount / expenses.length;

    // Category analysis
    const categoryTotals: { [key: string]: number } = {};
    expenses.forEach(exp => {
      categoryTotals[exp.category] = (categoryTotals[exp.category] || 0) + exp.amount;
    });

    const topCategory = Object.entries(categoryTotals)
      .sort(([,a], [,b]) => b - a)[0];

    if (topCategory) {
      const percentage = ((topCategory[1] / totalAmount) * 100).toFixed(1);
      insights.push(`Your highest spending category is ${topCategory[0]} at ${percentage}% of total expenses.`);
    }

    if (avgExpense > 50) {
      insights.push('Consider reviewing larger expenses to identify potential savings opportunities.');
    }

    if (categoryTotals['Food & Dining'] > totalAmount * 0.3) {
      insights.push('Food & Dining represents a significant portion of your spending. Consider meal planning to reduce costs.');
    }

    insights.push('Track your expenses regularly to identify spending patterns and opportunities to save.');

    return insights;
  }
}

export default new AIService();
