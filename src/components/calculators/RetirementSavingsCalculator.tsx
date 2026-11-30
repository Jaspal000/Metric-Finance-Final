import React, { useState, useEffect } from 'react';
import { DollarSign, Percent } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import { calculateRetirementSavings, type RetirementSavingsResult } from '@/utils/formulas/retirementSavings';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface RetirementSavingsInputState {
  currentAge: number;
  retirementAge: number;
  currentSavings: number;
  monthlyContribution: number;
  annualReturn: number;
  desiredIncome: number;
}

export const RetirementSavingsCalculator: React.FC = () => {
  const [input, setInput] = useState<RetirementSavingsInputState>({
    currentAge: 35,
    retirementAge: 65,
    currentSavings: 50000,
    monthlyContribution: 500,
    annualReturn: 7,
    desiredIncome: 60000,
  });
  const [result, setResult] = useState<RetirementSavingsResult | null>(null);

  useEffect(() => {
    if (input.retirementAge > input.currentAge) {
      setResult(
        calculateRetirementSavings(
          input.currentAge,
          input.retirementAge,
          input.currentSavings,
          input.monthlyContribution,
          input.annualReturn / 100,
          input.desiredIncome
        )
      );
    } else {
      setResult(null);
    }
  }, [input]);

  const handleChange = (field: keyof RetirementSavingsInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Savings Plan</h3>
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Current Age</label>
                <input type="number" value={input.currentAge} onChange={(e) => handleChange('currentAge', parseInt(e.target.value) || 0)} className="metric-input" min="0" max="100" step="1" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Retirement Age</label>
                <input type="number" value={input.retirementAge} onChange={(e) => handleChange('retirementAge', parseInt(e.target.value) || 0)} className="metric-input" min="0" max="100" step="1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Savings</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.currentSavings} onChange={(e) => handleChange('currentSavings', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="1000" />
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
              <label className="block text-sm font-medium text-slate-700 mb-2">Desired Annual Retirement Income</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.desiredIncome} onChange={(e) => handleChange('desiredIncome', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="1000" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result ? (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Projected Savings at {result.retirementAge}</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.projectedSavings)}</p>
                <p className="text-slate-400 text-sm mt-2">
                  {result.onTrack
                    ? 'On track — this covers your income goal at the 4% rule'
                    : `Short of the ${formatCurrency(result.requiredSavings)} target by ${formatCurrency(result.savingsGap)}`}
                </p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Required Savings (4% rule)</span>
                    <span className="font-semibold">{formatCurrency(result.requiredSavings)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Savings Gap</span>
                    <span className="font-semibold">{formatCurrency(result.savingsGap)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Extra Monthly Needed</span>
                    <span className="font-semibold">{formatCurrency(result.requiredMonthlyContribution)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Years to Retirement</span>
                    <span className="font-semibold">{result.yearsToRetirement}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Safe Annual Withdrawal (4%)</span>
                    <span className="font-semibold">{formatCurrency(result.safeWithdrawal)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Retirement Savings Calculator"
                resultsData={[
                  `Projected Savings: ${formatCurrency(result.projectedSavings)}`,
                  `Required Savings: ${formatCurrency(result.requiredSavings)}`,
                  `Savings Gap: ${formatCurrency(result.savingsGap)}`,
                  `On Track: ${result.onTrack ? 'Yes' : 'No'}`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="401k" />
            </>
          ) : (
            <div className="metric-card p-6">
              <p className="text-slate-600">Retirement age must be greater than your current age.</p>
              <p className="text-slate-500 text-sm mt-1">Assumed return: {formatPercent(input.annualReturn)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
