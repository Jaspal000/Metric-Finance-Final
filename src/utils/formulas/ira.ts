/**
 * IRA Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/ira-formula.js
 * Compares Traditional vs Roth IRA.
 * Tax rates and annual return are decimals (e.g. 0.22 for 22%).
 */

// 2024 IRA contribution limits (as in the original)
export const IRA_CONTRIBUTION_LIMIT = 7000;
export const IRA_CATCH_UP_CONTRIBUTION = 1000;

export interface IRAComparisonResult {
  currentTaxRate: number;
  retirementTaxRate: number;
  annualContribution: number;
  contributionLimit: number;
  years: number;
  traditional: {
    balance: number;
    taxDeduction: number;
    taxOnWithdrawal: number;
    afterTaxValue: number;
  };
  roth: {
    balance: number;
    afterTaxValue: number;
    taxFreeGrowth: number;
  };
  recommendation: string;
  difference: number;
  advantage: number;
}

export function compareIRA(
  currentTaxRate: number,
  retirementTaxRate: number,
  annualContribution: number,
  years: number,
  annualReturn: number,
  currentAge: number
): IRAComparisonResult {
  const monthlyReturn = annualReturn / 12;
  const months = years * 12;

  // Check contribution limit
  const limit = currentAge >= 50 ? IRA_CONTRIBUTION_LIMIT + IRA_CATCH_UP_CONTRIBUTION : IRA_CONTRIBUTION_LIMIT;
  const effectiveContribution = Math.min(annualContribution, limit);

  // Traditional IRA: tax deduction now, taxable withdrawals
  const traditionalTaxSavings = effectiveContribution * currentTaxRate;
  let traditionalBalance = 0;

  for (let i = 0; i < months; i++) {
    traditionalBalance = traditionalBalance * (1 + monthlyReturn) + (effectiveContribution / 12);
  }

  const traditionalTaxOnWithdrawal = traditionalBalance * retirementTaxRate;
  const traditionalAfterTax = traditionalBalance - traditionalTaxOnWithdrawal;

  // Roth IRA: after-tax contribution, tax-free growth
  // NOTE: the original computes an after-tax equivalent contribution but then
  // grows the same monthly contribution as Traditional; preserved faithfully.
  let rothBalance = 0;

  for (let i = 0; i < months; i++) {
    rothBalance = rothBalance * (1 + monthlyReturn) + (effectiveContribution / 12);
  }

  const rothAfterTax = rothBalance; // No tax on withdrawal

  // Determine winner
  const difference = rothAfterTax - traditionalAfterTax;
  const winner = difference > 0 ? 'roth' : 'traditional';

  return {
    currentTaxRate: Math.round(currentTaxRate * 10000) / 100,
    retirementTaxRate: Math.round(retirementTaxRate * 10000) / 100,
    annualContribution: Math.round(effectiveContribution * 100) / 100,
    contributionLimit: limit,
    years,
    traditional: {
      balance: Math.round(traditionalBalance * 100) / 100,
      taxDeduction: Math.round(traditionalTaxSavings * 100) / 100,
      taxOnWithdrawal: Math.round(traditionalTaxOnWithdrawal * 100) / 100,
      afterTaxValue: Math.round(traditionalAfterTax * 100) / 100,
    },
    roth: {
      balance: Math.round(rothBalance * 100) / 100,
      afterTaxValue: Math.round(rothAfterTax * 100) / 100,
      taxFreeGrowth: Math.round((rothBalance - (effectiveContribution * years)) * 100) / 100,
    },
    recommendation: winner,
    difference: Math.round(Math.abs(difference) * 100) / 100,
    advantage: Math.round((Math.abs(difference) / Math.max(traditionalAfterTax, rothAfterTax)) * 10000) / 100,
  };
}

export interface IRAGrowthYear {
  year: number;
  balance: number;
  contributions: number;
  growth: number;
}

/** Calculate IRA growth over time. */
export function calculateIRAGrowth(
  initialBalance: number,
  annualContribution: number,
  annualReturn: number,
  years: number
): IRAGrowthYear[] {
  const data: IRAGrowthYear[] = [];
  let balance = initialBalance;
  let totalContributions = initialBalance;

  for (let year = 0; year <= years; year++) {
    data.push({
      year,
      balance: Math.round(balance * 100) / 100,
      contributions: Math.round(totalContributions * 100) / 100,
      growth: Math.round((balance - totalContributions) * 100) / 100,
    });

    balance = balance * (1 + annualReturn) + annualContribution;
    totalContributions += annualContribution;
  }

  return data;
}
