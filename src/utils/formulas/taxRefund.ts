/**
 * Tax Refund Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/tax-refund-formula.js
 * Estimates a federal tax refund or amount owed.
 */

export type TaxRefundFilingStatus = 'single' | 'married' | 'hoh';

interface TaxBracket {
  limit: number;
  rate: number;
}

// 2024 Federal Tax Brackets (Single) — as in the original
export const TAX_REFUND_BRACKETS_SINGLE: TaxBracket[] = [
  { limit: 11600, rate: 0.10 },
  { limit: 47150, rate: 0.12 },
  { limit: 100525, rate: 0.22 },
  { limit: 191950, rate: 0.24 },
  { limit: 243725, rate: 0.32 },
  { limit: 609350, rate: 0.35 },
  { limit: Infinity, rate: 0.37 },
];

// 2024 Federal Tax Brackets (Married Filing Jointly) — as in the original
export const TAX_REFUND_BRACKETS_MFJ: TaxBracket[] = [
  { limit: 23200, rate: 0.10 },
  { limit: 94300, rate: 0.12 },
  { limit: 201050, rate: 0.22 },
  { limit: 383900, rate: 0.24 },
  { limit: 487450, rate: 0.32 },
  { limit: 731200, rate: 0.35 },
  { limit: Infinity, rate: 0.37 },
];

// Standard Deductions 2024 — as in the original
export const TAX_REFUND_STANDARD_DEDUCTIONS: Record<TaxRefundFilingStatus, number> = {
  single: 14600,
  married: 29200,
  hoh: 21900,
};

export function getMarginalRate(taxableIncome: number, brackets: TaxBracket[]): number {
  for (const bracket of brackets) {
    if (taxableIncome <= bracket.limit) {
      return bracket.rate * 100;
    }
  }
  return 37;
}

export interface TaxRefundBracketEntry {
  rate: number;
  taxableAmount: number;
  tax: number;
}

export interface TaxRefundResult {
  grossIncome: number;
  deduction: number;
  taxableIncome: number;
  taxBeforeCredits: number;
  credits: number;
  taxAfterCredits: number;
  withholding: number;
  refund: number;
  isRefund: boolean;
  effectiveRate: number;
  marginalRate: number;
  bracketBreakdown: TaxRefundBracketEntry[];
}

export function calculateTaxRefund(
  income: number,
  filingStatus: TaxRefundFilingStatus,
  withholding: number,
  deductions = 0,
  credits = 0
): TaxRefundResult {
  const standardDeduction = TAX_REFUND_STANDARD_DEDUCTIONS[filingStatus] || TAX_REFUND_STANDARD_DEDUCTIONS.single;
  const deduction = Math.max(deductions, standardDeduction);
  const taxableIncome = Math.max(0, income - deduction);

  const brackets = filingStatus === 'married' ? TAX_REFUND_BRACKETS_MFJ : TAX_REFUND_BRACKETS_SINGLE;
  let tax = 0;
  let remainingIncome = taxableIncome;
  let previousLimit = 0;

  const bracketBreakdown: TaxRefundBracketEntry[] = [];

  for (const bracket of brackets) {
    if (remainingIncome <= 0) break;

    const bracketSize = bracket.limit - previousLimit;
    const taxableInBracket = Math.min(remainingIncome, bracketSize);
    const bracketTax = taxableInBracket * bracket.rate;

    tax += bracketTax;
    remainingIncome -= taxableInBracket;

    bracketBreakdown.push({
      rate: bracket.rate * 100,
      taxableAmount: Math.round(taxableInBracket * 100) / 100,
      tax: Math.round(bracketTax * 100) / 100,
    });

    previousLimit = bracket.limit;
  }

  const taxAfterCredits = Math.max(0, tax - credits);
  const refund = withholding - taxAfterCredits;

  return {
    grossIncome: Math.round(income * 100) / 100,
    deduction: Math.round(deduction * 100) / 100,
    taxableIncome: Math.round(taxableIncome * 100) / 100,
    taxBeforeCredits: Math.round(tax * 100) / 100,
    credits: Math.round(credits * 100) / 100,
    taxAfterCredits: Math.round(taxAfterCredits * 100) / 100,
    withholding: Math.round(withholding * 100) / 100,
    refund: Math.round(refund * 100) / 100,
    isRefund: refund > 0,
    effectiveRate: taxableIncome > 0 ? Math.round((taxAfterCredits / income) * 10000) / 100 : 0,
    marginalRate: getMarginalRate(taxableIncome, brackets),
    bracketBreakdown,
  };
}
