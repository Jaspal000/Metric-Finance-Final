import React, { useState, useEffect } from 'react';
import { DollarSign, Percent, Home } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import {
  calculateEquity,
  calculateHELOCPayment,
  type HomeEquityResult,
  type HELOCPaymentResult,
} from '@/utils/formulas/homeEquity';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface HomeEquityInputState {
  homeValue: number;
  mortgageBalance: number;
  maxLTV: number;
  helocRate: number;
  interestOnly: boolean;
}

export const HomeEquityCalculator: React.FC = () => {
  const [input, setInput] = useState<HomeEquityInputState>({
    homeValue: 500000,
    mortgageBalance: 350000,
    maxLTV: 80,
    helocRate: 7,
    interestOnly: true,
  });
  const [result, setResult] = useState<HomeEquityResult | null>(null);
  const [heloc, setHeloc] = useState<HELOCPaymentResult | null>(null);

  useEffect(() => {
    const eq = calculateEquity(input.homeValue, input.mortgageBalance, input.maxLTV / 100);
    setResult(eq);
    setHeloc(calculateHELOCPayment(eq.availableEquity, input.helocRate / 100, input.interestOnly));
  }, [input]);

  const handleChange = (field: keyof HomeEquityInputState, value: number | boolean) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Property Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Home Value</label>
              <div className="relative">
                <Home className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.homeValue} onChange={(e) => handleChange('homeValue', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="1000" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Mortgage Balance</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.mortgageBalance} onChange={(e) => handleChange('mortgageBalance', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="1000" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Maximum LTV</label>
              <select value={input.maxLTV} onChange={(e) => handleChange('maxLTV', parseFloat(e.target.value))} className="metric-input">
                <option value={70}>70%</option>
                <option value={75}>75%</option>
                <option value={80}>80%</option>
                <option value={85}>85%</option>
                <option value={90}>90%</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">HELOC Interest Rate (for payment estimate)</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.helocRate} onChange={(e) => handleChange('helocRate', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="25" step="0.1" />
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={input.interestOnly}
                onChange={(e) => handleChange('interestOnly', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Interest-only HELOC payment
            </label>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Available Equity to Borrow</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.availableEquity)}</p>
                <p className="text-slate-400 text-sm mt-2">at a maximum combined LTV of {formatPercent(result.maxCombinedLTV)}</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Equity</span>
                    <span className="font-semibold">{formatCurrency(result.totalEquity)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Equity Percentage</span>
                    <span className="font-semibold">{formatPercent(result.equityPercentage)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Current LTV</span>
                    <span className="font-semibold">{formatPercent(result.currentLTV)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Combined LTV After Borrowing</span>
                    <span className="font-semibold">{formatPercent(result.combinedLTVAfter)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">HELOC Payment on Full Amount</span>
                    <span className="font-semibold">{heloc ? `${formatCurrency(heloc.monthlyPayment)}/mo` : '—'}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Home Equity Calculator"
                resultsData={[
                  `Available Equity: ${formatCurrency(result.availableEquity)}`,
                  `Total Equity: ${formatCurrency(result.totalEquity)}`,
                  `Current LTV: ${formatPercent(result.currentLTV)}`,
                  `Home Value: ${formatCurrency(result.homeValue)}`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="mortgage" />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
