/**
 * Stock Return Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/stock-return-formula.js
 * Calculates stock investment returns with dividends.
 */

export interface StockReturnResult {
  purchasePrice: number;
  shares: number;
  currentPrice: number;
  initialInvestment: number;
  currentValue: number;
  capitalGain: number;
  dividends: number;
  totalReturn: number;
  totalReturnPercent: number;
  dividendReinvested: boolean;
}

export function calculateStockReturn(
  purchasePrice: number,
  shares: number,
  currentPrice: number,
  totalDividends = 0,
  dividendReinvested = false
): StockReturnResult {
  const initialInvestment = purchasePrice * shares;
  const currentValue = currentPrice * shares;

  let dividendValue = totalDividends;
  let effectiveShares = shares;

  if (dividendReinvested && totalDividends > 0) {
    // Approximate additional shares from dividend reinvestment
    const avgPrice = (purchasePrice + currentPrice) / 2;
    const additionalShares = totalDividends / avgPrice;
    effectiveShares = shares + additionalShares;
    dividendValue = additionalShares * currentPrice;
  }

  const finalValue = (effectiveShares * currentPrice);
  void finalValue; // computed in the original but not returned
  const capitalGain = (currentPrice - purchasePrice) * shares;
  const totalReturn = capitalGain + dividendValue;
  const totalReturnPercent = (totalReturn / initialInvestment) * 100;

  return {
    purchasePrice: Math.round(purchasePrice * 100) / 100,
    shares: Math.round(effectiveShares * 100) / 100,
    currentPrice: Math.round(currentPrice * 100) / 100,
    initialInvestment: Math.round(initialInvestment * 100) / 100,
    currentValue: Math.round(currentValue * 100) / 100,
    capitalGain: Math.round(capitalGain * 100) / 100,
    dividends: Math.round(dividendValue * 100) / 100,
    totalReturn: Math.round(totalReturn * 100) / 100,
    totalReturnPercent: Math.round(totalReturnPercent * 100) / 100,
    dividendReinvested,
  };
}

export interface StockPurchase {
  price: number;
  shares: number;
  date?: string;
}

export interface CostBasisResult {
  totalShares: number;
  totalCost: number;
  averageCostPerShare: number;
}

/** Calculate cost basis for multiple purchases. */
export function calculateCostBasis(purchases: StockPurchase[]): CostBasisResult {
  let totalShares = 0;
  let totalCost = 0;

  for (const purchase of purchases) {
    totalShares += purchase.shares;
    totalCost += purchase.price * purchase.shares;
  }

  const averageCost = totalShares > 0 ? totalCost / totalShares : 0;

  return {
    totalShares: Math.round(totalShares * 10000) / 10000,
    totalCost: Math.round(totalCost * 100) / 100,
    averageCostPerShare: Math.round(averageCost * 100) / 100,
  };
}
