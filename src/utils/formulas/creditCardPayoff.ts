/**
 * Credit Card Payoff Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/credit-card-payoff-formula.js
 * Calculates credit card debt elimination.
 * apr is a decimal (e.g. 0.20 for 20%).
 */

export interface CreditCardScheduleEntry {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export interface CreditCardPayoffResult {
  balance: number;
  apr: number;
  monthlyPayment: number;
  months: number;
  years: number;
  remainingMonths: number;
  totalInterest: number;
  totalPaid: number;
  schedule: CreditCardScheduleEntry[];
}

export function calculatePayoff(balance: number, apr: number, monthlyPayment: number): CreditCardPayoffResult {
  const monthlyRate = apr / 12;
  let remaining = balance;
  let months = 0;
  let totalInterest = 0;
  const schedule: CreditCardScheduleEntry[] = [];

  while (remaining > 0 && months < 600) {
    months++;
    const interest = remaining * monthlyRate;
    const principal = Math.min(monthlyPayment - interest, remaining);

    remaining = remaining + interest - monthlyPayment;
    totalInterest += interest;

    if (remaining < 0) remaining = 0;

    schedule.push({
      month: months,
      payment: Math.round(monthlyPayment * 100) / 100,
      principal: Math.round(principal * 100) / 100,
      interest: Math.round(interest * 100) / 100,
      balance: Math.round(remaining * 100) / 100,
    });
  }

  const totalPaid = balance + totalInterest;

  return {
    balance: Math.round(balance * 100) / 100,
    apr: Math.round(apr * 10000) / 100,
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    months,
    years: Math.floor(months / 12),
    remainingMonths: months % 12,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalPaid: Math.round(totalPaid * 100) / 100,
    schedule: schedule.slice(0, 24), // First 24 months for display
  };
}

/** Calculate the minimum-payment scenario (payment = max($25, balance * pct)). */
export function calculateMinimumPayment(balance: number, apr: number, minPaymentPercent = 0.02): CreditCardPayoffResult {
  const minimumPayment = Math.max(25, balance * minPaymentPercent);
  return calculatePayoff(balance, apr, minimumPayment);
}

/** Find the payment needed to pay off by a target date. */
export function calculateRequiredPayment(balance: number, apr: number, targetMonths: number): number {
  const monthlyRate = apr / 12;

  if (apr === 0) {
    return balance / targetMonths;
  }

  const payment = balance * (monthlyRate * Math.pow(1 + monthlyRate, targetMonths)) /
                 (Math.pow(1 + monthlyRate, targetMonths) - 1);

  return Math.ceil(payment * 100) / 100;
}

export interface CreditCardComparison {
  current: CreditCardPayoffResult;
  increased: CreditCardPayoffResult;
  monthsSaved: number;
  interestSaved: number;
  additionalMonthly: number;
}

/** Compare payment scenarios. */
export function compareScenarios(
  balance: number,
  apr: number,
  currentPayment: number,
  increasedPayment: number
): CreditCardComparison {
  const current = calculatePayoff(balance, apr, currentPayment);
  const increased = calculatePayoff(balance, apr, increasedPayment);

  return {
    current,
    increased,
    monthsSaved: current.months - increased.months,
    interestSaved: Math.round((current.totalInterest - increased.totalInterest) * 100) / 100,
    additionalMonthly: Math.round((increasedPayment - currentPayment) * 100) / 100,
  };
}
