/**
 * Loan Payoff Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/loan-payoff-formula.js
 * Calculates payoff dates with extra payments and interest savings.
 * annualRate is a decimal (e.g. 0.075 for 7.5%).
 */

export interface PayoffScheduleEntry {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface LoanPayoffResult {
  months: number;
  years: number;
  remainingMonths: number;
  totalInterest: number;
  totalPaid: number;
  schedule: PayoffScheduleEntry[];
}

export function calculatePayoff(
  balance: number,
  annualRate: number,
  monthlyPayment: number,
  extraPayment = 0
): LoanPayoffResult {
  const monthlyRate = annualRate / 12;
  const totalMonthlyPayment = monthlyPayment + extraPayment;

  let currentBalance = balance;
  let months = 0;
  let totalInterest = 0;
  const schedule: PayoffScheduleEntry[] = [];

  while (currentBalance > 0 && months < 600) {
    const interest = currentBalance * monthlyRate;
    const principal = Math.min(totalMonthlyPayment - interest, currentBalance);

    currentBalance -= principal;
    totalInterest += interest;
    months++;

    schedule.push({
      month: months,
      payment: Math.round((principal + interest) * 100) / 100,
      principal: Math.round(principal * 100) / 100,
      interest: Math.round(interest * 100) / 100,
      balance: Math.round(Math.max(0, currentBalance) * 100) / 100,
    });
  }

  return {
    months,
    years: Math.floor(months / 12),
    remainingMonths: months % 12,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalPaid: Math.round((balance + totalInterest) * 100) / 100,
    schedule,
  };
}

export interface LoanPayoffComparison {
  standard: LoanPayoffResult;
  withExtra: LoanPayoffResult;
  monthsSaved: number;
  interestSaved: number;
  yearsSaved: number;
  monthsRemaining: number;
}

/** Compare standard vs extra payment scenarios. */
export function compareScenarios(
  balance: number,
  annualRate: number,
  monthlyPayment: number,
  extraPayment: number
): LoanPayoffComparison {
  const standard = calculatePayoff(balance, annualRate, monthlyPayment, 0);
  const withExtra = calculatePayoff(balance, annualRate, monthlyPayment, extraPayment);

  return {
    standard,
    withExtra,
    monthsSaved: standard.months - withExtra.months,
    interestSaved: Math.round((standard.totalInterest - withExtra.totalInterest) * 100) / 100,
    yearsSaved: Math.floor((standard.months - withExtra.months) / 12),
    monthsRemaining: (standard.months - withExtra.months) % 12,
  };
}

/** Calculate required extra payment to pay off by a target date. */
export function calculateRequiredExtraPayment(
  balance: number,
  annualRate: number,
  monthlyPayment: number,
  targetMonths: number
): number {
  // Binary search for the required payment
  let low = 0;
  let high = balance * 2;
  let requiredPayment = monthlyPayment;

  for (let i = 0; i < 100; i++) {
    const testPayment = (low + high) / 2;
    const result = calculatePayoff(balance, annualRate, testPayment, 0);

    if (result.months <= targetMonths) {
      high = testPayment;
      requiredPayment = testPayment;
    } else {
      low = testPayment;
    }
  }

  return Math.round((requiredPayment - monthlyPayment) * 100) / 100;
}
