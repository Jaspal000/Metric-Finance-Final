/**
 * Retirement Savings Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/retirement-savings-formula.js
 * Calculates retirement savings needs and projections.
 * annualReturn is a decimal (e.g. 0.07 for 7%).
 */

export interface RetirementSavingsYear {
  age: number;
  balance: number;
  contributions: number;
}

export interface RetirementSavingsResult {
  currentAge: number;
  retirementAge: number;
  yearsToRetirement: number;
  currentSavings: number;
  monthlyContribution: number;
  projectedSavings: number;
  requiredSavings: number;
  savingsGap: number;
  requiredMonthlyContribution: number;
  onTrack: boolean;
  yearlyData: RetirementSavingsYear[];
  safeWithdrawal: number;
}

export function calculateRetirementSavings(
  currentAge: number,
  retirementAge: number,
  currentSavings: number,
  monthlyContribution: number,
  annualReturn: number,
  desiredIncome: number
): RetirementSavingsResult {
  const yearsToRetirement = retirementAge - currentAge;
  const monthsToRetirement = yearsToRetirement * 12;
  const monthlyReturn = annualReturn / 12;

  // Future value of current savings
  const fvCurrentSavings = currentSavings * Math.pow(1 + monthlyReturn, monthsToRetirement);

  // Future value of contributions
  const fvContributions = monthlyContribution *
    (Math.pow(1 + monthlyReturn, monthsToRetirement) - 1) / monthlyReturn;

  const projectedSavings = fvCurrentSavings + fvContributions;

  // Required savings using 4% rule
  const requiredSavings = desiredIncome / 0.04;

  // Gap analysis
  const savingsGap = Math.max(0, requiredSavings - projectedSavings);

  // Required monthly contribution to meet goal
  let requiredMonthlyContribution = 0;
  if (savingsGap > 0) {
    requiredMonthlyContribution = savingsGap * monthlyReturn /
      (Math.pow(1 + monthlyReturn, monthsToRetirement) - 1);
  }

  // Yearly projection
  const yearlyData: RetirementSavingsYear[] = [];
  let runningBalance = currentSavings;
  for (let year = currentAge; year <= retirementAge; year++) {
    yearlyData.push({
      age: year,
      balance: Math.round(runningBalance * 100) / 100,
      contributions: Math.round((year - currentAge) * 12 * monthlyContribution * 100) / 100,
    });
    runningBalance = runningBalance * (1 + annualReturn) + (monthlyContribution * 12);
  }

  return {
    currentAge,
    retirementAge,
    yearsToRetirement,
    currentSavings: Math.round(currentSavings * 100) / 100,
    monthlyContribution: Math.round(monthlyContribution * 100) / 100,
    projectedSavings: Math.round(projectedSavings * 100) / 100,
    requiredSavings: Math.round(requiredSavings * 100) / 100,
    savingsGap: Math.round(savingsGap * 100) / 100,
    requiredMonthlyContribution: Math.round(requiredMonthlyContribution * 100) / 100,
    onTrack: projectedSavings >= requiredSavings,
    yearlyData,
    safeWithdrawal: Math.round(projectedSavings * 0.04 * 100) / 100,
  };
}

/** Calculate how long savings will last in retirement (years, or Infinity). */
export function calculateSavingsLongevity(
  startingBalance: number,
  annualWithdrawal: number,
  annualReturn: number
): number {
  if (annualWithdrawal >= startingBalance * annualReturn) {
    // Will eventually deplete
    let balance = startingBalance;
    let years = 0;
    while (balance > 0 && years < 100) {
      balance = balance * (1 + annualReturn) - annualWithdrawal;
      years++;
    }
    return years;
  }
  return Infinity; // Will last indefinitely
}
