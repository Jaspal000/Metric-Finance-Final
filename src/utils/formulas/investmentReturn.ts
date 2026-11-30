/**
 * Investment Return Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/investment-return-formula.js
 * Calculates ROI, CAGR, and annualized returns.
 */

export interface TotalReturnResult {
  initialInvestment: number;
  finalValue: number;
  dividends: number;
  totalReturn: number;
  totalReturnPercent: number;
}

export function calculateTotalReturn(
  initialInvestment: number,
  finalValue: number,
  dividends = 0
): TotalReturnResult {
  const totalReturn = (finalValue - initialInvestment) + dividends;
  const totalReturnPercent = (totalReturn / initialInvestment) * 100;

  return {
    initialInvestment: Math.round(initialInvestment * 100) / 100,
    finalValue: Math.round(finalValue * 100) / 100,
    dividends: Math.round(dividends * 100) / 100,
    totalReturn: Math.round(totalReturn * 100) / 100,
    totalReturnPercent: Math.round(totalReturnPercent * 100) / 100,
  };
}

export interface CAGRResult {
  initialValue: number;
  finalValue: number;
  years: number;
  cagr: number;
  doublingTime: number;
}

export function calculateCAGR(initialValue: number, finalValue: number, years: number): CAGRResult {
  const cagr = Math.pow(finalValue / initialValue, 1 / years) - 1;
  const cagrPercent = cagr * 100;

  return {
    initialValue: Math.round(initialValue * 100) / 100,
    finalValue: Math.round(finalValue * 100) / 100,
    years,
    cagr: Math.round(cagrPercent * 100) / 100,
    doublingTime: cagr > 0 ? Math.round(72 / cagrPercent * 10) / 10 : 0,
  };
}

/** Calculate annualized return (percentage) from a total return percentage. */
export function calculateAnnualizedReturn(totalReturnPercent: number, years: number): number {
  const totalReturn = totalReturnPercent / 100;
  const annualized = Math.pow(1 + totalReturn, 1 / years) - 1;
  return Math.round(annualized * 10000) / 100;
}

export interface InvestmentComparisonInput {
  name: string;
  initial: number;
  final: number;
  dividends?: number;
  years: number;
}

export interface InvestmentComparisonResult extends TotalReturnResult {
  name: string;
  cagr: number;
  annualizedReturn: number;
}

/** Compare multiple investments. */
export function compareInvestments(investments: InvestmentComparisonInput[]): InvestmentComparisonResult[] {
  return investments.map(inv => {
    const totalReturn = calculateTotalReturn(inv.initial, inv.final, inv.dividends || 0);
    const cagr = calculateCAGR(inv.initial, inv.final + (inv.dividends || 0), inv.years);

    return {
      name: inv.name,
      ...totalReturn,
      cagr: cagr.cagr,
      annualizedReturn: calculateAnnualizedReturn(totalReturn.totalReturnPercent, inv.years),
    };
  });
}
