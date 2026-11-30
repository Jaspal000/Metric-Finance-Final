import React, { useState, useEffect } from 'react';
import { DollarSign, Clock, TrendingUp } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import {
  calculateTotalReturn,
  calculateCAGR,
  calculateAnnualizedReturn,
  type TotalReturnResult,
  type CAGRResult,
} from '@/utils/formulas/investmentReturn';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface InvestmentReturnInputState {
  initialInvestment: number;
  finalValue: number;
  dividends: number;
  years: number;
}

export const InvestmentReturnCalculator: React.FC = () => {
  const [input, setInput] = useState<InvestmentReturnInputState>({
    initialInvestment: 10000,
    finalValue: 20000,
    dividends: 500,
    years: 10,
  });
  const [totalReturn, setTotalReturn] = useState<TotalReturnResult | null>(null);
  const [cagr, setCagr] = useState<CAGRResult | null>(null);
  const [annualized, setAnnualized] = useState(0);

  useEffect(() => {
    const tr = calculateTotalReturn(input.initialInvestment, input.finalValue, input.dividends);
    setTotalReturn(tr);
    if (input.initialInvestment > 0 && input.years > 0) {
      setCagr(calculateCAGR(input.initialInvestment, input.finalValue + input.dividends, input.years));
      setAnnualized(calculateAnnualizedReturn(tr.totalReturnPercent, input.years));
    } else {
      setCagr(null);
      setAnnualized(0);
    }
  }, [input]);

  const handleChange = (field: keyof InvestmentReturnInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Investment Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Initial Investment</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.initialInvestment} onChange={(e) => handleChange('initialInvestment', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Final Value</label>
              <div className="relative">
                <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.finalValue} onChange={(e) => handleChange('finalValue', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Dividends Received</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.dividends} onChange={(e) => handleChange('dividends', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="10" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Holding Period (Years)</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.years} onChange={(e) => handleChange('years', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="0.5" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {totalReturn && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Total Return</p>
                <p className="text-4xl md:text-5xl font-bold">{formatPercent(totalReturn.totalReturnPercent)}</p>
                <p className="text-slate-400 text-sm mt-2">{formatCurrency(totalReturn.totalReturn)} gained over {input.years} years</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Gain</span>
                    <span className="font-semibold">{formatCurrency(totalReturn.totalReturn)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">CAGR (incl. dividends)</span>
                    <span className="font-semibold">{cagr ? formatPercent(cagr.cagr) : '—'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Annualized Return</span>
                    <span className="font-semibold">{formatPercent(annualized)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Doubling Time at CAGR</span>
                    <span className="font-semibold">{cagr && cagr.doublingTime > 0 ? `${cagr.doublingTime} years` : '—'}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Investment Return Calculator"
                resultsData={[
                  `Total Return: ${formatPercent(totalReturn.totalReturnPercent)} (${formatCurrency(totalReturn.totalReturn)})`,
                  `CAGR: ${cagr ? formatPercent(cagr.cagr) : 'n/a'}`,
                  `Initial Investment: ${formatCurrency(totalReturn.initialInvestment)}`,
                  `Final Value: ${formatCurrency(totalReturn.finalValue)}`,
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
