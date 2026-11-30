/**
 * Budget Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/budget-formula.js
 * Creates personalized budgets using various methods.
 */

export interface BudgetCategory {
  amount: number;
  percentage: number;
  examples: string[];
}

export interface Budget503020Result {
  method: string;
  income: number;
  categories: {
    needs: BudgetCategory;
    wants: BudgetCategory;
    savings: BudgetCategory;
  };
}

/** Calculate a 50/30/20 budget from monthly after-tax income. */
export function calculate503020Budget(income: number): Budget503020Result {
  const needs = income * 0.50;
  const wants = income * 0.30;
  const savings = income * 0.20;

  return {
    method: '50/30/20 Rule',
    income: Math.round(income * 100) / 100,
    categories: {
      needs: {
        amount: Math.round(needs * 100) / 100,
        percentage: 50,
        examples: ['Rent/Mortgage', 'Utilities', 'Groceries', 'Insurance', 'Minimum Debt Payments'],
      },
      wants: {
        amount: Math.round(wants * 100) / 100,
        percentage: 30,
        examples: ['Dining Out', 'Entertainment', 'Hobbies', 'Subscriptions', 'Shopping'],
      },
      savings: {
        amount: Math.round(savings * 100) / 100,
        percentage: 20,
        examples: ['Emergency Fund', 'Retirement', 'Debt Payoff', 'Investments'],
      },
    },
  };
}

export interface ZeroBasedBudgetResult {
  method: string;
  income: number;
  expenses: Array<{ category: string; amount: number; percentage: number }>;
  totalExpenses: number;
  remaining: number;
  balanced: boolean;
}

/** Calculate a zero-based budget from income and expense categories. */
export function calculateZeroBasedBudget(income: number, expenses: Record<string, number>): ZeroBasedBudgetResult {
  const totalExpenses = Object.values(expenses).reduce((sum, val) => sum + val, 0);
  const remaining = income - totalExpenses;

  return {
    method: 'Zero-Based Budget',
    income: Math.round(income * 100) / 100,
    expenses: Object.entries(expenses).map(([category, amount]) => ({
      category,
      amount: Math.round(amount * 100) / 100,
      percentage: Math.round((amount / income) * 10000) / 100,
    })),
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    remaining: Math.round(remaining * 100) / 100,
    balanced: remaining === 0,
  };
}

export interface EnvelopeBudgetResult {
  method: string;
  income: number;
  envelopes: Array<{ category: string; percentage: number; amount: number }>;
  totalAllocated: number;
  unallocated: number;
}

/** Calculate envelope budget allocations from category percentages. */
export function calculateEnvelopeBudget(income: number, allocations: Record<string, number>): EnvelopeBudgetResult {
  const envelopes = Object.entries(allocations).map(([category, percentage]) => ({
    category,
    percentage,
    amount: Math.round(income * (percentage / 100) * 100) / 100,
  }));

  const totalAllocated = envelopes.reduce((sum, env) => sum + env.amount, 0);

  return {
    method: 'Envelope Budget',
    income: Math.round(income * 100) / 100,
    envelopes,
    totalAllocated: Math.round(totalAllocated * 100) / 100,
    unallocated: Math.round((income - totalAllocated) * 100) / 100,
  };
}

export interface SpendingAnalysisEntry {
  category: string;
  actual: number;
  recommended: number;
  difference: number;
  status: string;
}

export interface SpendingAnalysisResult {
  income: number;
  analysis: SpendingAnalysisEntry[];
  totalSpending: number;
}

/** Analyze spending vs recommended category targets. */
export function analyzeSpending(income: number, actualSpending: Record<string, number>): SpendingAnalysisResult {
  const recommended: Record<string, number> = {
    housing: income * 0.30,
    food: income * 0.15,
    transportation: income * 0.10,
    utilities: income * 0.10,
    savings: income * 0.20,
    debt: income * 0.10,
    other: income * 0.05,
  };

  const analysis = Object.entries(actualSpending).map(([category, actual]) => {
    const rec = recommended[category] || 0;
    const difference = actual - rec;
    const status = difference > rec * 0.1 ? 'over' : difference < -rec * 0.1 ? 'under' : 'on-track';

    return {
      category,
      actual: Math.round(actual * 100) / 100,
      recommended: Math.round(rec * 100) / 100,
      difference: Math.round(difference * 100) / 100,
      status,
    };
  });

  return {
    income: Math.round(income * 100) / 100,
    analysis,
    totalSpending: Math.round(Object.values(actualSpending).reduce((sum, val) => sum + val, 0) * 100) / 100,
  };
}
