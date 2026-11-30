/**
 * Home Equity Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/home-equity-formula.js
 * Calculates available home equity and borrowing capacity.
 * maxLTV and annualRate are decimals (e.g. 0.80, 0.07).
 */

export interface HomeEquityResult {
  homeValue: number;
  mortgageBalance: number;
  totalEquity: number;
  equityPercentage: number;
  availableEquity: number;
  currentLTV: number;
  maxCombinedLTV: number;
  combinedLTVAfter: number;
}

export function calculateEquity(homeValue: number, mortgageBalance: number, maxLTV = 0.80): HomeEquityResult {
  const equity = homeValue - mortgageBalance;
  const equityPercentage = (equity / homeValue) * 100;
  const maxTotalLoans = homeValue * maxLTV;
  const availableEquity = Math.max(0, maxTotalLoans - mortgageBalance);
  const ltv = (mortgageBalance / homeValue) * 100;
  const combinedLTV = ((mortgageBalance + availableEquity) / homeValue) * 100;

  return {
    homeValue: Math.round(homeValue * 100) / 100,
    mortgageBalance: Math.round(mortgageBalance * 100) / 100,
    totalEquity: Math.round(equity * 100) / 100,
    equityPercentage: Math.round(equityPercentage * 100) / 100,
    availableEquity: Math.round(availableEquity * 100) / 100,
    currentLTV: Math.round(ltv * 100) / 100,
    maxCombinedLTV: maxLTV * 100,
    combinedLTVAfter: Math.round(combinedLTV * 100) / 100,
  };
}

export interface HELOCPaymentResult {
  monthlyPayment: number;
  interestOnly: boolean;
  principalPayment: number;
}

/** Calculate HELOC payment (interest-only, or 20-year amortization for repayment). */
export function calculateHELOCPayment(balance: number, annualRate: number, interestOnly = true): HELOCPaymentResult {
  const monthlyRate = annualRate / 12;
  const interestPayment = balance * monthlyRate;

  if (interestOnly) {
    return {
      monthlyPayment: Math.round(interestPayment * 100) / 100,
      interestOnly: true,
      principalPayment: 0,
    };
  }

  // 20-year amortization for repayment
  const months = 240;
  const monthlyPayment = balance * (monthlyRate * Math.pow(1 + monthlyRate, months)) /
                        (Math.pow(1 + monthlyRate, months) - 1);

  return {
    monthlyPayment: Math.round(monthlyPayment * 100) / 100,
    interestOnly: false,
    principalPayment: Math.round((monthlyPayment - interestPayment) * 100) / 100,
  };
}
