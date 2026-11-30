import React, { useState, useEffect } from 'react';
import { DollarSign, Hash, TrendingUp } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import { calculateStockReturn, type StockReturnResult } from '@/utils/formulas/stockReturn';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface StockReturnInputState {
  purchasePrice: number;
  shares: number;
  currentPrice: number;
  totalDividends: number;
  dividendReinvested: boolean;
}

export const StockReturnCalculator: React.FC = () => {
  const [input, setInput] = useState<StockReturnInputState>({
    purchasePrice: 100,
    shares: 100,
    currentPrice: 150,
    totalDividends: 200,
    dividendReinvested: false,
  });
  const [result, setResult] = useState<StockReturnResult | null>(null);

  useEffect(() => {
    setResult(
      calculateStockReturn(
        input.purchasePrice,
        input.shares,
        input.currentPrice,
        input.totalDividends,
        input.dividendReinvested
      )
    );
  }, [input]);

  const handleChange = (field: keyof StockReturnInputState, value: number | boolean) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Stock Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Purchase Price per Share</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.purchasePrice} onChange={(e) => handleChange('purchasePrice', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="0.01" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Number of Shares</label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.shares} onChange={(e) => handleChange('shares', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Price per Share</label>
              <div className="relative">
                <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.currentPrice} onChange={(e) => handleChange('currentPrice', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="0.01" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Total Dividends Received</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.totalDividends} onChange={(e) => handleChange('totalDividends', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="10" />
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={input.dividendReinvested}
                onChange={(e) => handleChange('dividendReinvested', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Dividends were reinvested
            </label>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Total Return</p>
                <p className="text-4xl md:text-5xl font-bold">{formatPercent(result.totalReturnPercent)}</p>
                <p className="text-slate-400 text-sm mt-2">{formatCurrency(result.totalReturn)} on {formatCurrency(result.initialInvestment)} invested</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Initial Investment</span>
                    <span className="font-semibold">{formatCurrency(result.initialInvestment)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Current Value</span>
                    <span className="font-semibold">{formatCurrency(result.currentValue)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Capital Gain</span>
                    <span className="font-semibold">{formatCurrency(result.capitalGain)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Dividend Value</span>
                    <span className="font-semibold">{formatCurrency(result.dividends)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Stock Return Calculator"
                resultsData={[
                  `Total Return: ${formatPercent(result.totalReturnPercent)} (${formatCurrency(result.totalReturn)})`,
                  `Initial Investment: ${formatCurrency(result.initialInvestment)}`,
                  `Current Value: ${formatCurrency(result.currentValue)}`,
                  `Capital Gain: ${formatCurrency(result.capitalGain)}`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="general" />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
