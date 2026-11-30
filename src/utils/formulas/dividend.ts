/**
 * Dividend Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/dividend-formula.js
 * Calculates dividend income and yield.
 * Rates are decimals (e.g. 0.05 for 5%).
 */

export interface DividendProjectionYear {
  year: number;
  dividendPerShare: number;
  annualIncome: number;
  yieldOnCost: number;
  cumulativeDividends: number;
}

export interface DividendResult {
  sharePrice: number;
  sharesOwned: number;
  portfolioValue: number;
  annualDividend: number;
  currentYield: number;
  annualIncome: number;
  monthlyIncome: number;
  dividendGrowth: number;
  projections: DividendProjectionYear[];
  reinvestmentScenario: {
    finalShares: number;
    finalValue: number;
    additionalShares: number;
    additionalValue: number;
  };
}

export function calculateDividends(
  sharePrice: number,
  sharesOwned: number,
  annualDividend: number,
  dividendGrowth = 0,
  years = 10
): DividendResult {
  const currentYield = (annualDividend / sharePrice) * 100;
  const annualIncome = annualDividend * sharesOwned;
  const portfolioValue = sharePrice * sharesOwned;

  // Project future dividends
  const projections: DividendProjectionYear[] = [];
  let projectedDividend = annualDividend;
  let cumulativeDividends = 0;

  for (let year = 1; year <= years; year++) {
    projectedDividend = projectedDividend * (1 + dividendGrowth);
    const yearIncome = projectedDividend * sharesOwned;
    cumulativeDividends += yearIncome;

    projections.push({
      year,
      dividendPerShare: Math.round(projectedDividend * 100) / 100,
      annualIncome: Math.round(yearIncome * 100) / 100,
      yieldOnCost: Math.round((projectedDividend / sharePrice) * 10000) / 100,
      cumulativeDividends: Math.round(cumulativeDividends * 100) / 100,
    });
  }

  // Dividend reinvestment scenario
  let reinvestedShares = sharesOwned;
  let reinvestedValue = portfolioValue;

  for (let year = 1; year <= years; year++) {
    const yearDividend = annualDividend * Math.pow(1 + dividendGrowth, year);
    const yearIncome = yearDividend * reinvestedShares;
    const newShares = yearIncome / sharePrice;
    reinvestedShares += newShares;
    reinvestedValue = reinvestedShares * sharePrice;
  }

  return {
    sharePrice: Math.round(sharePrice * 100) / 100,
    sharesOwned: Math.round(sharesOwned * 100) / 100,
    portfolioValue: Math.round(portfolioValue * 100) / 100,
    annualDividend: Math.round(annualDividend * 100) / 100,
    currentYield: Math.round(currentYield * 100) / 100,
    annualIncome: Math.round(annualIncome * 100) / 100,
    monthlyIncome: Math.round((annualIncome / 12) * 100) / 100,
    dividendGrowth: Math.round(dividendGrowth * 10000) / 100,
    projections,
    reinvestmentScenario: {
      finalShares: Math.round(reinvestedShares * 100) / 100,
      finalValue: Math.round(reinvestedValue * 100) / 100,
      additionalShares: Math.round((reinvestedShares - sharesOwned) * 100) / 100,
      additionalValue: Math.round((reinvestedValue - portfolioValue) * 100) / 100,
    },
  };
}

/** Calculate dividend yield on cost (percentage). */
export function calculateYieldOnCost(costBasis: number, currentDividend: number): number {
  return Math.round((currentDividend / costBasis) * 10000) / 100;
}
