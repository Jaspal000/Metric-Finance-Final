/**
 * Dollar Cost Averaging Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/dollar-cost-averaging-formula.js
 * Compares DCA vs lump sum investing.
 * Rates are decimals (e.g. 0.08 for 8%).
 */

export interface DCAMonthData {
  month: number;
  invested: number;
  balance: number;
  shares: number;
}

export interface DCAResult {
  totalAmount: number;
  monthlyInvestment: number;
  months: number;
  expectedReturn: number;
  dca: {
    totalInvested: number;
    finalBalance: number;
    totalReturn: number;
    returnPercent: number;
  };
  lumpSum: {
    totalInvested: number;
    finalBalance: number;
    totalReturn: number;
    returnPercent: number;
  };
  comparison: {
    difference: number;
    winner: string;
    dcaAdvantage: number;
  };
  monthlyData: DCAMonthData[];
}

export function simulateDCA(
  totalAmount: number,
  monthlyInvestment: number,
  months: number,
  expectedReturn: number,
  volatility = 0.15
): DCAResult {
  const monthlyReturn = expectedReturn / 12;
  // NOTE: faithful to the original — monthlyVolatility is computed but unused there.
  const monthlyVolatility = volatility / Math.sqrt(12);
  void monthlyVolatility;

  // Simplified simulation using expected values
  let dcaBalance = 0;
  let totalInvested = 0;
  const monthlyData: DCAMonthData[] = [];

  for (let month = 1; month <= months; month++) {
    totalInvested += monthlyInvestment;
    dcaBalance = (dcaBalance + monthlyInvestment) * (1 + monthlyReturn);

    monthlyData.push({
      month,
      invested: Math.round(totalInvested * 100) / 100,
      balance: Math.round(dcaBalance * 100) / 100,
      shares: Math.round((totalInvested / (100 * (1 + monthlyReturn * month))) * 100) / 100,
    });
  }

  // Lump sum scenario
  const lumpSumBalance = totalAmount * Math.pow(1 + monthlyReturn, months);

  // Average cost per share (simplified) — computed but unused in the original return value.
  const averageCost = totalInvested / months;
  void averageCost;

  return {
    totalAmount: Math.round(totalAmount * 100) / 100,
    monthlyInvestment: Math.round(monthlyInvestment * 100) / 100,
    months,
    expectedReturn: Math.round(expectedReturn * 10000) / 100,
    dca: {
      totalInvested: Math.round(totalInvested * 100) / 100,
      finalBalance: Math.round(dcaBalance * 100) / 100,
      totalReturn: Math.round((dcaBalance - totalInvested) * 100) / 100,
      returnPercent: Math.round(((dcaBalance - totalInvested) / totalInvested) * 10000) / 100,
    },
    lumpSum: {
      totalInvested: Math.round(totalAmount * 100) / 100,
      finalBalance: Math.round(lumpSumBalance * 100) / 100,
      totalReturn: Math.round((lumpSumBalance - totalAmount) * 100) / 100,
      returnPercent: Math.round(((lumpSumBalance - totalAmount) / totalAmount) * 10000) / 100,
    },
    comparison: {
      difference: Math.round((lumpSumBalance - dcaBalance) * 100) / 100,
      winner: lumpSumBalance > dcaBalance ? 'lumpSum' : 'dca',
      dcaAdvantage: Math.round(((dcaBalance - lumpSumBalance) / lumpSumBalance) * 10000) / 100,
    },
    monthlyData,
  };
}

export interface DCAPurchase {
  amount: number;
  price: number;
}

export interface AverageCostResult {
  totalInvested: number;
  totalShares: number;
  averageCostPerShare: number;
}

/** Calculate average cost basis from multiple purchases. */
export function calculateAverageCost(purchases: DCAPurchase[]): AverageCostResult {
  let totalShares = 0;
  let totalCost = 0;

  for (const purchase of purchases) {
    const shares = purchase.amount / purchase.price;
    totalShares += shares;
    totalCost += purchase.amount;
  }

  const averageCost = totalShares > 0 ? totalCost / totalShares : 0;

  return {
    totalInvested: Math.round(totalCost * 100) / 100,
    totalShares: Math.round(totalShares * 10000) / 10000,
    averageCostPerShare: Math.round(averageCost * 100) / 100,
  };
}
