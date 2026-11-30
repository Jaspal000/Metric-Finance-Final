import React, { useState, useEffect } from 'react';
import { DollarSign, Percent, Clock, Hash, Coins } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import { calculateDividends, type DividendResult } from '@/utils/formulas/dividend';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface DividendInputState {
  sharePrice: number;
  sharesOwned: number;
  annualDividend: number;
  dividendGrowth: number;
  years: number;
}

export const DividendCalculator: React.FC = () => {
  const [input, setInput] = useState<DividendInputState>({
    sharePrice: 50,
    sharesOwned: 200,
    annualDividend: 2,
    dividendGrowth: 5,
    years: 10,
  });
  const [result, setResult] = useState<DividendResult | null>(null);

  useEffect(() => {
    setResult(
      calculateDividends(
        input.sharePrice,
        input.sharesOwned,
        input.annualDividend,
        input.dividendGrowth / 100,
        input.years
      )
    );
  }, [input]);

  const handleChange = (field: keyof DividendInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Dividend Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Share Price</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.sharePrice} onChange={(e) => handleChange('sharePrice', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="0.01" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Shares Owned</label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.sharesOwned} onChange={(e) => handleChange('sharesOwned', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Annual Dividend per Share</label>
              <div className="relative">
                <Coins className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.annualDividend} onChange={(e) => handleChange('annualDividend', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="0.01" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Dividend Growth Rate</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.dividendGrowth} onChange={(e) => handleChange('dividendGrowth', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="30" step="0.1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Projection Period (Years)</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.years} onChange={(e) => handleChange('years', Math.min(40, Math.max(1, parseInt(e.target.value) || 1)))} className="metric-input pl-10" min="1" max="40" step="1" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Annual Dividend Income</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.annualIncome)}</p>
                <p className="text-slate-400 text-sm mt-2">{formatCurrency(result.monthlyIncome)} per month</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Portfolio Value</span>
                    <span className="font-semibold">{formatCurrency(result.portfolioValue)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Current Yield</span>
                    <span className="font-semibold">{formatPercent(result.currentYield)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Dividend per Share</span>
                    <span className="font-semibold">{formatCurrency(result.annualDividend)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Shares with Reinvestment ({input.years} yrs)</span>
                    <span className="font-semibold">{result.reinvestmentScenario.finalShares}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Value with Reinvestment</span>
                    <span className="font-semibold">{formatCurrency(result.reinvestmentScenario.finalValue)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Dividend Calculator"
                resultsData={[
                  `Annual Dividend Income: ${formatCurrency(result.annualIncome)}`,
                  `Monthly Income: ${formatCurrency(result.monthlyIncome)}`,
                  `Portfolio Value: ${formatCurrency(result.portfolioValue)}`,
                  `Current Yield: ${formatPercent(result.currentYield)}`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="general" />
            </>
          )}
        </div>
      </div>

      {result && result.projections.length > 0 && (
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Dividend Growth Projection</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-3 font-semibold text-slate-700">Year</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Dividend / Share</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Annual Income</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Yield on Cost</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Cumulative</th>
                </tr>
              </thead>
              <tbody>
                {result.projections.map((row) => (
                  <tr key={row.year} className="border-b border-slate-100">
                    <td className="py-2 px-3">{row.year}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(row.dividendPerShare)}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(row.annualIncome)}</td>
                    <td className="py-2 px-3 text-right">{formatPercent(row.yieldOnCost)}</td>
                    <td className="py-2 px-3 text-right font-medium">{formatCurrency(row.cumulativeDividends)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
