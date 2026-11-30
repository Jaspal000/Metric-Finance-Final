/**
 * Emergency Fund Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/emergency-fund-formula.js
 * Calculates recommended emergency savings.
 */

export interface EmergencyFundResult {
  monthlyExpenses: number;
  monthsNeeded: number;
  recommendedAmount: number;
  minimumAmount: number;
  idealAmount: number;
  factors: {
    jobStability: number;
    dependents: number;
    dualIncome: boolean;
  };
  milestones: {
    oneMonth: number;
    threeMonths: number;
    sixMonths: number;
    twelveMonths: number;
  };
}

export function calculateEmergencyFund(
  monthlyExpenses: number,
  jobStability: number,
  dependents: number,
  dualIncome: boolean
): EmergencyFundResult {
  // Base recommendation: 3-6 months
  let monthsNeeded = 3;

  // Adjust for job stability
  if (jobStability <= 2) monthsNeeded += 3;
  else if (jobStability === 3) monthsNeeded += 1;

  // Adjust for dependents
  if (dependents > 0) monthsNeeded += 1;
  if (dependents > 2) monthsNeeded += 1;

  // Adjust for dual income
  if (dualIncome) monthsNeeded -= 1;

  // Cap at reasonable limits
  monthsNeeded = Math.max(3, Math.min(12, monthsNeeded));

  const recommendedAmount = monthlyExpenses * monthsNeeded;
  const minimumAmount = monthlyExpenses * 3;
  const idealAmount = monthlyExpenses * 6;

  return {
    monthlyExpenses: Math.round(monthlyExpenses * 100) / 100,
    monthsNeeded,
    recommendedAmount: Math.round(recommendedAmount * 100) / 100,
    minimumAmount: Math.round(minimumAmount * 100) / 100,
    idealAmount: Math.round(idealAmount * 100) / 100,
    factors: {
      jobStability,
      dependents,
      dualIncome,
    },
    milestones: {
      oneMonth: Math.round(monthlyExpenses * 100) / 100,
      threeMonths: Math.round(monthlyExpenses * 3 * 100) / 100,
      sixMonths: Math.round(monthlyExpenses * 6 * 100) / 100,
      twelveMonths: Math.round(monthlyExpenses * 12 * 100) / 100,
    },
  };
}

export interface TimeToGoalResult {
  currentSavings: number;
  goalAmount: number;
  remaining: number;
  monthlyContribution: number;
  monthsToGoal: number;
  yearsToGoal: number;
  remainingMonths: number;
}

/** Calculate time to reach an emergency fund goal. */
export function calculateTimeToGoal(
  currentSavings: number,
  goalAmount: number,
  monthlyContribution: number
): TimeToGoalResult {
  const remaining = Math.max(0, goalAmount - currentSavings);
  const months = monthlyContribution > 0 ? Math.ceil(remaining / monthlyContribution) : Infinity;

  return {
    currentSavings: Math.round(currentSavings * 100) / 100,
    goalAmount: Math.round(goalAmount * 100) / 100,
    remaining: Math.round(remaining * 100) / 100,
    monthlyContribution: Math.round(monthlyContribution * 100) / 100,
    monthsToGoal: months,
    yearsToGoal: Math.floor(months / 12),
    remainingMonths: months % 12,
  };
}

export interface EmergencyExpenses {
  housing?: number;
  utilities?: number;
  groceries?: number;
  insurance?: number;
  transportation?: number;
  minimumDebtPayments?: number;
  entertainment?: number;
  dining?: number;
  shopping?: number;
  subscriptions?: number;
}

export interface CoverageResult {
  emergencyFund: number;
  essentialExpenses: number;
  discretionaryExpenses: number;
  totalExpenses: number;
  coverage: {
    essentialMonths: number;
    totalMonths: number;
    essentialPercentage: number;
  };
}

/** Calculate emergency fund coverage against a monthly expense breakdown. */
export function calculateCoverage(emergencyFund: number, expenses: EmergencyExpenses): CoverageResult {
  const essentialExpenses =
    (expenses.housing || 0) +
    (expenses.utilities || 0) +
    (expenses.groceries || 0) +
    (expenses.insurance || 0) +
    (expenses.transportation || 0) +
    (expenses.minimumDebtPayments || 0);

  const discretionaryExpenses =
    (expenses.entertainment || 0) +
    (expenses.dining || 0) +
    (expenses.shopping || 0) +
    (expenses.subscriptions || 0);

  const totalExpenses = essentialExpenses + discretionaryExpenses;

  return {
    emergencyFund: Math.round(emergencyFund * 100) / 100,
    essentialExpenses: Math.round(essentialExpenses * 100) / 100,
    discretionaryExpenses: Math.round(discretionaryExpenses * 100) / 100,
    totalExpenses: Math.round(totalExpenses * 100) / 100,
    coverage: {
      essentialMonths: Math.floor(emergencyFund / essentialExpenses),
      totalMonths: Math.floor(emergencyFund / totalExpenses),
      essentialPercentage: Math.round((emergencyFund / (essentialExpenses * 6)) * 10000) / 100,
    },
  };
}
