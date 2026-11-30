/**
 * Tax-Deferred Growth Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/tax-deferred-formula.js
 * Compares taxable vs tax-deferred vs Roth investment growth.
 * annualReturn and taxRate are decimals.
 */

export interface TaxDeferredAccountResult {
  balance: number;
  contributions: number;
  growth: number;
  taxOnWithdrawal?: number;
  afterTaxValue?: number;
}

export interface TaxDeferredResult {
  years: number;
  initialInvestment: number;
  totalContributions: number;
  taxable: TaxDeferredAccountResult;
  traditional: Required<TaxDeferredAccountResult>;
  roth: Required<Pick<TaxDeferredAccountResult, 'balance' | 'contributions' | 'growth' | 'afterTaxValue'>>;
  advantage: number;
}

export function calculateTaxDeferredGrowth(
  initialInvestment: number,
  monthlyContribution: number,
  annualReturn: number,
  years: number,
  taxRate: number,
  contributionType: 'traditional' | 'roth' = 'traditional'
): TaxDeferredResult {
  void contributionType; // accepted by the original signature; does not change its math
  const monthlyRate = annualReturn / 12;
  const months = years * 12;

  // Taxable account calculation
  let taxableBalance = initialInvestment;
  let taxableContributions = initialInvestment;
  let taxableCostBasis = initialInvestment;

  for (let i = 0; i < months; i++) {
    const returnAmount = taxableBalance * monthlyRate;
    const taxOnReturn = returnAmount * taxRate;
    taxableBalance += returnAmount - taxOnReturn + monthlyContribution;
    taxableContributions += monthlyContribution;
    taxableCostBasis += monthlyContribution;
  }
  void taxableCostBasis; // tracked in the original but not returned

  // Tax-deferred account calculation (Traditional 401k/IRA)
  let deferredBalance = initialInvestment;
  let deferredContributions = initialInvestment;

  for (let i = 0; i < months; i++) {
    deferredBalance = deferredBalance * (1 + monthlyRate) + monthlyContribution;
    deferredContributions += monthlyContribution;
  }

  // After-tax value of deferred account
  const deferredTax = (deferredBalance - deferredContributions) * taxRate;
  const deferredAfterTax = deferredBalance - deferredTax;

  // Roth account calculation (after-tax contributions, tax-free growth)
  let rothBalance = initialInvestment;

  for (let i = 0; i < months; i++) {
    rothBalance = rothBalance * (1 + monthlyRate) + monthlyContribution;
  }

  return {
    years,
    initialInvestment: Math.round(initialInvestment * 100) / 100,
    totalContributions: Math.round(deferredContributions * 100) / 100,
    taxable: {
      balance: Math.round(taxableBalance * 100) / 100,
      contributions: Math.round(taxableContributions * 100) / 100,
      growth: Math.round((taxableBalance - taxableContributions) * 100) / 100,
    },
    traditional: {
      balance: Math.round(deferredBalance * 100) / 100,
      contributions: Math.round(deferredContributions * 100) / 100,
      growth: Math.round((deferredBalance - deferredContributions) * 100) / 100,
      taxOnWithdrawal: Math.round(deferredTax * 100) / 100,
      afterTaxValue: Math.round(deferredAfterTax * 100) / 100,
    },
    roth: {
      balance: Math.round(rothBalance * 100) / 100,
      contributions: Math.round(deferredContributions * 100) / 100,
      growth: Math.round((rothBalance - deferredContributions) * 100) / 100,
      afterTaxValue: Math.round(rothBalance * 100) / 100,
    },
    advantage: Math.round((deferredAfterTax - taxableBalance) * 100) / 100,
  };
}
