import React, { useState, useEffect } from 'react';
import { DollarSign, Percent, Clock } from 'lucide-react';
import { formatCurrency } from '@/utils/calculations';
import { calculateRefinance, type RefinanceResult } from '@/utils/formulas/refinance';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface RefinanceInputState {
  currentBalance: number;
  currentRate: number;
  currentPayment: number;
  newRate: number;
  newTerm: number;
  closingCosts: number;
}

export const RefinanceCalculator: React.FC = () => {
  const [input, setInput] = useState<RefinanceInputState>({
    currentBalance: 300000,
    currentRate: 7,
    currentPayment: 2000,
    newRate: 5.5,
    newTerm: 30,
    closingCosts: 5000,
  });
  const [result, setResult] = useState<RefinanceResult | null>(null);

  useEffect(() => {
    setResult(
      calculateRefinance(
        input.currentBalance,
        input.currentRate / 100,
        input.currentPayment,
        input.newRate / 100,
        input.newTerm,
        input.closingCosts
      )
    );
  }, [input]);

  const handleChange = (field: keyof RefinanceInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Refinance Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Loan Balance</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.currentBalance} onChange={(e) => handleChange('currentBalance', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="1000" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Interest Rate</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.currentRate} onChange={(e) => handleChange('currentRate', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="25" step="0.1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Monthly Payment</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.currentPayment} onChange={(e) => handleChange('currentPayment', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="10" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">New Interest Rate</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.newRate} onChange={(e) => handleChange('newRate', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="25" step="0.1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">New Loan Term</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select value={input.newTerm} onChange={(e) => handleChange('newTerm', parseInt(e.target.value))} className="metric-input pl-10">
                  <option value={15}>15 years</option>
                  <option value={20}>20 years</option>
                  <option value={30}>30 years</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Closing Costs</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.closingCosts} onChange={(e) => handleChange('closingCosts', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Monthly Savings</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.monthlySavings)}</p>
                <p className="text-slate-400 text-sm mt-2">
                  {result.shouldRefinance
                    ? `Refinancing looks worthwhile — break-even in ${result.breakEvenMonths} months`
                    : 'Refinancing may not pay off quickly at these numbers'}
                </p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">New Monthly Payment</span>
                    <span className="font-semibold">{formatCurrency(result.newMonthlyPayment)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Break-Even Point</span>
                    <span className="font-semibold">{result.breakEvenMonths} months ({result.breakEvenYears} yrs {result.breakEvenRemainingMonths} mos)</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Interest Savings</span>
                    <span className="font-semibold">{formatCurrency(result.totalInterestSavings)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Closing Costs</span>
                    <span className="font-semibold">{formatCurrency(result.closingCosts)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Refinance Calculator"
                resultsData={[
                  `Monthly Savings: ${formatCurrency(result.monthlySavings)}`,
                  `New Monthly Payment: ${formatCurrency(result.newMonthlyPayment)}`,
                  `Break-Even: ${result.breakEvenMonths} months`,
                  `Total Interest Savings: ${formatCurrency(result.totalInterestSavings)}`,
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
