/**
 * Retirement Income Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/retirement-income-formula.js
 * Estimates retirement income from all sources.
 * withdrawalRate, annualReturn and inflation are decimals.
 */

export interface RetirementIncomeResult {
  retirementSavings: number;
  withdrawalRate: number;
  monthlyIncome: {
    savingsWithdrawal: number;
    socialSecurity: number;
    pension: number;
    other: number;
    total: number;
  };
  annualIncome: {
    savingsWithdrawal: number;
    socialSecurity: number;
    pension: number;
    other: number;
    total: number;
  };
  incomeSources: {
    savings: number;
    socialSecurity: number;
    pension: number;
    other: number;
  };
}

export function calculateRetirementIncome(
  retirementSavings: number,
  socialSecurity: number,
  pension: number,
  otherIncome: number,
  withdrawalRate = 0.04
): RetirementIncomeResult {
  const annualSavingsWithdrawal = retirementSavings * withdrawalRate;
  const monthlySavingsWithdrawal = annualSavingsWithdrawal / 12;

  const totalMonthlyIncome = monthlySavingsWithdrawal + socialSecurity + pension + otherIncome;
  const totalAnnualIncome = totalMonthlyIncome * 12;

  return {
    retirementSavings: Math.round(retirementSavings * 100) / 100,
    withdrawalRate: Math.round(withdrawalRate * 10000) / 100,
    monthlyIncome: {
      savingsWithdrawal: Math.round(monthlySavingsWithdrawal * 100) / 100,
      socialSecurity: Math.round(socialSecurity * 100) / 100,
      pension: Math.round(pension * 100) / 100,
      other: Math.round(otherIncome * 100) / 100,
      total: Math.round(totalMonthlyIncome * 100) / 100,
    },
    annualIncome: {
      savingsWithdrawal: Math.round(annualSavingsWithdrawal * 100) / 100,
      socialSecurity: Math.round(socialSecurity * 12 * 100) / 100,
      pension: Math.round(pension * 12 * 100) / 100,
      other: Math.round(otherIncome * 12 * 100) / 100,
      total: Math.round(totalAnnualIncome * 100) / 100,
    },
    incomeSources: {
      savings: Math.round((monthlySavingsWithdrawal / totalMonthlyIncome) * 10000) / 100,
      socialSecurity: Math.round((socialSecurity / totalMonthlyIncome) * 10000) / 100,
      pension: Math.round((pension / totalMonthlyIncome) * 10000) / 100,
      other: Math.round((otherIncome / totalMonthlyIncome) * 10000) / 100,
    },
  };
}

export interface RequiredSavingsResult {
  targetMonthlyIncome: number;
  guaranteedIncome: number;
  incomeGap: number;
  requiredSavings: number;
  withdrawalRate: number;
}

/** Calculate required savings for a target income. */
export function calculateRequiredSavings(
  targetMonthlyIncome: number,
  socialSecurity: number,
  pension: number,
  withdrawalRate = 0.04
): RequiredSavingsResult {
  const incomeGap = Math.max(0, targetMonthlyIncome - socialSecurity - pension);
  const requiredSavings = (incomeGap * 12) / withdrawalRate;

  return {
    targetMonthlyIncome: Math.round(targetMonthlyIncome * 100) / 100,
    guaranteedIncome: Math.round((socialSecurity + pension) * 100) / 100,
    incomeGap: Math.round(incomeGap * 100) / 100,
    requiredSavings: Math.round(requiredSavings * 100) / 100,
    withdrawalRate: Math.round(withdrawalRate * 10000) / 100,
  };
}

export interface RetirementYearProjection {
  year: number;
  startingBalance: number;
  withdrawals: number;
  investmentReturn: number;
  endingBalance: number;
  monthlyIncome: number;
}

/** Project income over retirement years. */
export function projectRetirementYears(
  startingSavings: number,
  monthlyIncome: number,
  annualReturn: number,
  inflation = 0.025
): RetirementYearProjection[] {
  const projections: RetirementYearProjection[] = [];
  let balance = startingSavings;
  let currentIncome = monthlyIncome;
  let year = 0;

  while (balance > 0 && year < 50) {
    const annualWithdrawal = currentIncome * 12;
    const investmentReturn = balance * annualReturn;

    balance = balance + investmentReturn - annualWithdrawal;

    projections.push({
      year,
      startingBalance: Math.round((balance + annualWithdrawal - investmentReturn) * 100) / 100,
      withdrawals: Math.round(annualWithdrawal * 100) / 100,
      investmentReturn: Math.round(investmentReturn * 100) / 100,
      endingBalance: Math.round(Math.max(0, balance) * 100) / 100,
      monthlyIncome: Math.round(currentIncome * 100) / 100,
    });

    currentIncome = currentIncome * (1 + inflation);
    year++;
  }

  return projections;
}
