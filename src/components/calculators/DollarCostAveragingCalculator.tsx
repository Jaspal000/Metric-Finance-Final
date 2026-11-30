import React, { useState, useEffect } from 'react';
import { DollarSign, Percent, Clock } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import { simulateDCA, type DCAResult } from '@/utils/formulas/dollarCostAveraging';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface DCAInputState {
  totalAmount: number;
  monthlyInvestment: number;
  months: number;
  expectedReturn: number;
}

export const DollarCostAveragingCalculator: React.FC = () => {
  const [input, setInput] = useState<DCAInputState>({
    totalAmount: 12000,
    monthlyInvestment: 1000,
    months: 12,
    expectedReturn: 8,
  });
  const [result, setResult] = useState<DCAResult | null>(null);

  useEffect(() => {
    setResult(simulateDCA(input.totalAmount, input.monthlyInvestment, input.months, input.expectedReturn / 100));
  }, [input]);

  const handleChange = (field: keyof DCAInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Investment Plan</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Total Amount to Invest</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.totalAmount} onChange={(e) => handleChange('totalAmount', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Investment</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.monthlyInvestment} onChange={(e) => handleChange('monthlyInvestment', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="50" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Number of Months</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.months} onChange={(e) => handleChange('months', Math.min(120, Math.max(1, parseInt(e.target.value) || 1)))} className="metric-input pl-10" min="1" max="120" step="1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Expected Annual Return</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.expectedReturn} onChange={(e) => handleChange('expectedReturn', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="50" step="0.1" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">DCA Final Balance</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.dca.finalBalance)}</p>
                <p className="text-slate-400 text-sm mt-2">
                  Lump sum ends at {formatCurrency(result.lumpSum.finalBalance)} — {result.comparison.winner === 'dca' ? 'DCA' : 'lump sum'} wins by {formatCurrency(Math.abs(result.comparison.difference))}
                </p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">DCA Total Invested</span>
                    <span className="font-semibold">{formatCurrency(result.dca.totalInvested)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">DCA Total Return</span>
                    <span className="font-semibold">{formatCurrency(result.dca.totalReturn)} ({formatPercent(result.dca.returnPercent)})</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Lump Sum Invested</span>
                    <span className="font-semibold">{formatCurrency(result.lumpSum.totalInvested)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Lump Sum Total Return</span>
                    <span className="font-semibold">{formatCurrency(result.lumpSum.totalReturn)} ({formatPercent(result.lumpSum.returnPercent)})</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Dollar Cost Averaging Calculator"
                resultsData={[
                  `DCA Final Balance: ${formatCurrency(result.dca.finalBalance)}`,
                  `DCA Total Invested: ${formatCurrency(result.dca.totalInvested)}`,
                  `Lump Sum Final Balance: ${formatCurrency(result.lumpSum.finalBalance)}`,
                  `Winner: ${result.comparison.winner === 'dca' ? 'Dollar Cost Averaging' : 'Lump Sum'}`,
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
