/**
 * Debt Payoff Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/debt-payoff-formula.js
 * Calculates debt elimination strategies (avalanche vs snowball).
 * Rates are decimals (e.g. 0.18 for 18%).
 */

export interface DebtInput {
  name: string;
  balance: number;
  rate: number;
  minimumPayment: number;
}

export interface DebtMonthPayment {
  name: string;
  payment: number;
  interest: number;
  remaining: number;
}

export interface DebtMonthData {
  month: number;
  payments: DebtMonthPayment[];
  totalPaid: number;
}

export interface DebtPayoffPlan {
  method: string;
  months: number;
  years: number;
  remainingMonths: number;
  totalInterest: number;
  totalPayments: number;
  payoffOrder: Array<{ name: string; month: number }>;
  schedule: DebtMonthData[];
}

interface WorkingDebt extends DebtInput {
  remaining: number;
}

/** Calculate a payoff plan for debts already sorted by strategy. */
export function calculatePayoffPlan(sortedDebts: DebtInput[], extraPayment: number, method: string): DebtPayoffPlan {
  const debts: WorkingDebt[] = sortedDebts.map(d => ({ ...d, remaining: d.balance }));
  let month = 0;
  let totalInterest = 0;
  const schedule: DebtMonthData[] = [];
  const payoffOrder: Array<{ name: string; month: number }> = [];

  while (debts.some(d => d.remaining > 0) && month < 600) {
    month++;
    let monthlyExtra = extraPayment;
    const monthData: DebtMonthData = { month, payments: [], totalPaid: 0 };

    for (const debt of debts) {
      if (debt.remaining <= 0) continue;

      const interest = debt.remaining * (debt.rate / 12);
      totalInterest += interest;
      debt.remaining += interest;

      let payment = debt.minimumPayment;

      // Apply extra to first non-zero debt
      if (monthlyExtra > 0 && debt.remaining > 0) {
        payment += monthlyExtra;
        monthlyExtra = 0;
      }

      // Don't overpay
      payment = Math.min(payment, debt.remaining);
      debt.remaining -= payment;

      monthData.payments.push({
        name: debt.name,
        payment: Math.round(payment * 100) / 100,
        interest: Math.round(interest * 100) / 100,
        remaining: Math.round(Math.max(0, debt.remaining) * 100) / 100,
      });

      monthData.totalPaid += payment;

      // Track payoff
      if (debt.remaining <= 0 && !payoffOrder.find(p => p.name === debt.name)) {
        payoffOrder.push({ name: debt.name, month });
      }
    }

    schedule.push(monthData);
  }

  const totalPayments = debts.reduce((sum, d) => sum + d.balance, 0) + totalInterest;

  return {
    method,
    months: month,
    years: Math.floor(month / 12),
    remainingMonths: month % 12,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalPayments: Math.round(totalPayments * 100) / 100,
    payoffOrder,
    schedule: schedule.slice(0, 12), // First year only for display
  };
}

/** Calculate debt payoff using the avalanche method (highest rate first). */
export function calculateAvalanche(debts: DebtInput[], extraPayment: number): DebtPayoffPlan {
  const sortedDebts = [...debts].sort((a, b) => b.rate - a.rate);
  return calculatePayoffPlan(sortedDebts, extraPayment, 'avalanche');
}

/** Calculate debt payoff using the snowball method (smallest balance first). */
export function calculateSnowball(debts: DebtInput[], extraPayment: number): DebtPayoffPlan {
  const sortedDebts = [...debts].sort((a, b) => a.balance - b.balance);
  return calculatePayoffPlan(sortedDebts, extraPayment, 'snowball');
}

export interface DebtMethodComparison {
  avalanche: DebtPayoffPlan;
  snowball: DebtPayoffPlan;
  winner: string;
  interestDifference: number;
  timeDifference: number;
  recommendation: string;
}

/** Compare avalanche vs snowball. */
export function compareMethods(debts: DebtInput[], extraPayment: number): DebtMethodComparison {
  const avalanche = calculateAvalanche(debts, extraPayment);
  const snowball = calculateSnowball(debts, extraPayment);

  return {
    avalanche,
    snowball,
    winner: avalanche.totalInterest < snowball.totalInterest ? 'avalanche' : 'snowball',
    interestDifference: Math.round(Math.abs(avalanche.totalInterest - snowball.totalInterest) * 100) / 100,
    timeDifference: Math.abs(avalanche.months - snowball.months),
    recommendation: avalanche.totalInterest < snowball.totalInterest * 0.95
      ? 'avalanche'
      : 'snowball',
  };
}
