import React, { useState, useEffect } from 'react';
import { DollarSign, Percent, Clock } from 'lucide-react';
import { formatCurrency } from '@/utils/calculations';
import { calculateTaxDeferredGrowth, type TaxDeferredResult } from '@/utils/formulas/taxDeferred';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface TaxDeferredInputState {
  initialInvestment: number;
  monthlyContribution: number;
  annualReturn: number;
  years: number;
  taxRate: number;
}

export const TaxDeferredCalculator: React.FC = () => {
  const [input, setInput] = useState<TaxDeferredInputState>({
    initialInvestment: 10000,
    monthlyContribution: 500,
    annualReturn: 7,
    years: 30,
    taxRate: 22,
  });
  const [result, setResult] = useState<TaxDeferredResult | null>(null);

  useEffect(() => {
    setResult(
      calculateTaxDeferredGrowth(
        input.initialInvestment,
        input.monthlyContribution,
        input.annualReturn / 100,
        input.years,
        input.taxRate / 100
      )
    );
  }, [input]);

  const handleChange = (field: keyof TaxDeferredInputState, value: number) => {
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
                <input type="number" value={input.initialInvestment} onChange={(e) => handleChange('initialInvestment', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Contribution</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.monthlyContribution} onChange={(e) => handleChange('monthlyContribution', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="50" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Expected Annual Return</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.annualReturn} onChange={(e) => handleChange('annualReturn', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="30" step="0.1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Years</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.years} onChange={(e) => handleChange('years', Math.max(1, parseInt(e.target.value) || 1))} className="metric-input pl-10" min="1" max="50" step="1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Tax Rate on Returns / Withdrawals</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.taxRate} onChange={(e) => handleChange('taxRate', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="50" step="1" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Tax-Advantaged Advantage (Traditional, after tax)</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.advantage)}</p>
                <p className="text-slate-400 text-sm mt-2">more than a taxable account over {result.years} years</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Taxable Account Balance</span>
                    <span className="font-semibold">{formatCurrency(result.taxable.balance)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Traditional (pre-tax balance)</span>
                    <span className="font-semibold">{formatCurrency(result.traditional.balance)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Traditional Tax on Withdrawal</span>
                    <span className="font-semibold">{formatCurrency(result.traditional.taxOnWithdrawal)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Traditional After-Tax Value</span>
                    <span className="font-semibold">{formatCurrency(result.traditional.afterTaxValue)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Roth Balance (tax-free)</span>
                    <span className="font-semibold">{formatCurrency(result.roth.balance)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Total Contributions</span>
                    <span className="font-semibold">{formatCurrency(result.totalContributions)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Tax-Deferred Growth Calculator"
                resultsData={[
                  `Taxable Balance: ${formatCurrency(result.taxable.balance)}`,
                  `Traditional After-Tax: ${formatCurrency(result.traditional.afterTaxValue)}`,
                  `Roth Balance: ${formatCurrency(result.roth.balance)}`,
                  `Tax-Advantaged Advantage: ${formatCurrency(result.advantage)}`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="tax" />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
