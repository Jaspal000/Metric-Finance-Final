/**
 * Self-Employment Tax Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/self-employment-tax-formula.js
 * Calculates SE tax for freelancers and contractors.
 */

// 2024 rates (as in the original)
export const SE_SOCIAL_SECURITY_RATE = 0.124;
export const SE_MEDICARE_RATE = 0.029;
export const SE_ADDITIONAL_MEDICARE_RATE = 0.009;
export const SE_SOCIAL_SECURITY_WAGE_BASE = 168600;
export const SE_TAX_RATE = 0.153; // 12.4% + 2.9%

export interface SelfEmploymentTaxResult {
  netEarnings: number;
  taxableEarnings: number;
  socialSecurityTax: number;
  medicareTax: number;
  additionalMedicareTax: number;
  totalSETax: number;
  deductiblePortion: number;
  quarterlyPayment: number;
  effectiveRate: number;
}

export function calculateSETax(netEarnings: number, otherWages = 0): SelfEmploymentTaxResult {
  // 92.35% of net earnings is subject to SE tax
  const taxableEarnings = netEarnings * 0.9235;

  // Social Security portion (capped at wage base)
  const remainingWageBase = Math.max(0, SE_SOCIAL_SECURITY_WAGE_BASE - otherWages);
  const socialSecurityEarnings = Math.min(taxableEarnings, remainingWageBase);
  const socialSecurityTax = socialSecurityEarnings * SE_SOCIAL_SECURITY_RATE;

  // Medicare portion (no cap)
  const medicareTax = taxableEarnings * SE_MEDICARE_RATE;

  // Additional Medicare for high earners
  const additionalMedicareThreshold = 200000; // Single filer
  let additionalMedicareTax = 0;
  if (taxableEarnings > additionalMedicareThreshold) {
    additionalMedicareTax = (taxableEarnings - additionalMedicareThreshold) * SE_ADDITIONAL_MEDICARE_RATE;
  }

  const totalSETax = socialSecurityTax + medicareTax + additionalMedicareTax;

  // Deductible portion (50% of SE tax)
  const deductiblePortion = totalSETax * 0.5;

  // Quarterly estimated payments
  const quarterlyPayment = totalSETax / 4;

  return {
    netEarnings: Math.round(netEarnings * 100) / 100,
    taxableEarnings: Math.round(taxableEarnings * 100) / 100,
    socialSecurityTax: Math.round(socialSecurityTax * 100) / 100,
    medicareTax: Math.round(medicareTax * 100) / 100,
    additionalMedicareTax: Math.round(additionalMedicareTax * 100) / 100,
    totalSETax: Math.round(totalSETax * 100) / 100,
    deductiblePortion: Math.round(deductiblePortion * 100) / 100,
    quarterlyPayment: Math.round(quarterlyPayment * 100) / 100,
    effectiveRate: netEarnings > 0 ? Math.round((totalSETax / netEarnings) * 10000) / 100 : 0,
  };
}
