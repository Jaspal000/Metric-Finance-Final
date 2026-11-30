/**
 * Refinance Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/refinance-formula.js
 * Calculates break-even and savings from refinancing.
 * Rates are decimals (e.g. 0.07 for 7%).
 */

export interface RefinanceResult {
  newMonthlyPayment: number;
  monthlySavings: number;
  breakEvenMonths: number;
  breakEvenYears: number;
  breakEvenRemainingMonths: number;
  totalInterestSavings: number;
  closingCosts: number;
  shouldRefinance: boolean;
}

export function calculateRefinance(
  currentBalance: number,
  currentRate: number,
  currentPayment: number,
  newRate: number,
  newTerm: number,
  closingCosts: number
): RefinanceResult {
  const monthlyNewRate = newRate / 12;
  const newMonths = newTerm * 12;

  // Calculate new monthly payment
  let newMonthlyPayment: number;
  if (newRate === 0) {
    newMonthlyPayment = currentBalance / newMonths;
  } else {
    newMonthlyPayment = currentBalance * (monthlyNewRate * Math.pow(1 + monthlyNewRate, newMonths)) /
                       (Math.pow(1 + monthlyNewRate, newMonths) - 1);
  }

  const monthlySavings = currentPayment - newMonthlyPayment;

  // Calculate break-even
  const breakEvenMonths = closingCosts / monthlySavings;

  // Calculate total interest comparison
  const currentMonthsRemaining = estimateRemainingMonths(currentBalance, currentRate, currentPayment);
  const currentTotalInterest = (currentPayment * currentMonthsRemaining) - currentBalance;
  const newTotalInterest = (newMonthlyPayment * newMonths) - currentBalance;
  const interestSavings = currentTotalInterest - newTotalInterest;

  return {
    newMonthlyPayment: Math.round(newMonthlyPayment * 100) / 100,
    monthlySavings: Math.round(monthlySavings * 100) / 100,
    breakEvenMonths: Math.ceil(breakEvenMonths),
    breakEvenYears: Math.floor(breakEvenMonths / 12),
    breakEvenRemainingMonths: Math.ceil(breakEvenMonths % 12),
    totalInterestSavings: Math.round(interestSavings * 100) / 100,
    closingCosts: Math.round(closingCosts * 100) / 100,
    shouldRefinance: monthlySavings > 0 && breakEvenMonths < 60,
  };
}

/** Estimate remaining months on the current loan. */
export function estimateRemainingMonths(balance: number, rate: number, monthlyPayment: number): number {
  const monthlyRate = rate / 12;
  let months = 0;
  let currentBalance = balance;

  while (currentBalance > 0 && months < 600) {
    const interest = currentBalance * monthlyRate;
    const principal = monthlyPayment - interest;
    currentBalance -= principal;
    months++;
  }

  return months;
}
