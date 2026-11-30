import React, { useState, useEffect } from 'react';
import { DollarSign, Percent } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import { calculateRetirementIncome, type RetirementIncomeResult } from '@/utils/formulas/retirementIncome';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface RetirementIncomeInputState {
  retirementSavings: number;
  socialSecurity: number;
  pension: number;
  otherIncome: number;
  withdrawalRate: number;
}

export const RetirementIncomeCalculator: React.FC = () => {
  const [input, setInput] = useState<RetirementIncomeInputState>({
    retirementSavings: 1000000,
    socialSecurity: 2000,
    pension: 0,
    otherIncome: 0,
    withdrawalRate: 4,
  });
  const [result, setResult] = useState<RetirementIncomeResult | null>(null);

  useEffect(() => {
    setResult(
      calculateRetirementIncome(
        input.retirementSavings,
        input.socialSecurity,
        input.pension,
        input.otherIncome,
        input.withdrawalRate / 100
      )
    );
  }, [input]);

  const handleChange = (field: keyof RetirementIncomeInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  const moneyField = (field: keyof RetirementIncomeInputState, label: string, step = 100) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
      <div className="relative">
        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input type="number" value={input[field]} onChange={(e) => handleChange(field, parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step={step} />
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Income Sources</h3>
          <div className="space-y-5">
            {moneyField('retirementSavings', 'Retirement Savings at Retirement', 1000)}
            {moneyField('socialSecurity', 'Social Security (monthly)')}
            {moneyField('pension', 'Pension (monthly)')}
            {moneyField('otherIncome', 'Other Income (monthly)')}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Savings Withdrawal Rate</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.withdrawalRate} onChange={(e) => handleChange('withdrawalRate', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="15" step="0.1" />
              </div>
              <p className="text-xs text-slate-500 mt-1">The classic 4% rule is a common starting point</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Total Monthly Income</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.monthlyIncome.total)}</p>
                <p className="text-slate-400 text-sm mt-2">{formatCurrency(result.annualIncome.total)} per year</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">From Savings ({formatPercent(result.withdrawalRate)} rule)</span>
                    <span className="font-semibold">{formatCurrency(result.monthlyIncome.savingsWithdrawal)}/mo ({formatPercent(result.incomeSources.savings)})</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Social Security</span>
                    <span className="font-semibold">{formatCurrency(result.monthlyIncome.socialSecurity)}/mo ({formatPercent(result.incomeSources.socialSecurity)})</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Pension</span>
                    <span className="font-semibold">{formatCurrency(result.monthlyIncome.pension)}/mo ({formatPercent(result.incomeSources.pension)})</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Other Income</span>
                    <span className="font-semibold">{formatCurrency(result.monthlyIncome.other)}/mo ({formatPercent(result.incomeSources.other)})</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Retirement Income Calculator"
                resultsData={[
                  `Total Monthly Income: ${formatCurrency(result.monthlyIncome.total)}`,
                  `Total Annual Income: ${formatCurrency(result.annualIncome.total)}`,
                  `From Savings: ${formatCurrency(result.monthlyIncome.savingsWithdrawal)}/mo`,
                  `Social Security: ${formatCurrency(result.monthlyIncome.socialSecurity)}/mo`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="401k" />
            </>
          )}
        </div>
      </div>
    </div>
  );
};
