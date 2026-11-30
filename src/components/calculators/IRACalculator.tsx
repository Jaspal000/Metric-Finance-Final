import React, { useState, useEffect } from 'react';
import { DollarSign, Percent, Clock } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import { compareIRA, type IRAComparisonResult } from '@/utils/formulas/ira';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface IRAInputState {
  currentTaxRate: number;
  retirementTaxRate: number;
  annualContribution: number;
  years: number;
  annualReturn: number;
  currentAge: number;
}

export const IRACalculator: React.FC = () => {
  const [input, setInput] = useState<IRAInputState>({
    currentTaxRate: 22,
    retirementTaxRate: 15,
    annualContribution: 6000,
    years: 30,
    annualReturn: 7,
    currentAge: 35,
  });
  const [result, setResult] = useState<IRAComparisonResult | null>(null);

  useEffect(() => {
    setResult(
      compareIRA(
        input.currentTaxRate / 100,
        input.retirementTaxRate / 100,
        input.annualContribution,
        input.years,
        input.annualReturn / 100,
        input.currentAge
      )
    );
  }, [input]);

  const handleChange = (field: keyof IRAInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">IRA Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Tax Rate</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.currentTaxRate} onChange={(e) => handleChange('currentTaxRate', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="50" step="1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Retirement Tax Rate</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.retirementTaxRate} onChange={(e) => handleChange('retirementTaxRate', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="50" step="1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Annual Contribution</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.annualContribution} onChange={(e) => handleChange('annualContribution', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
              <p className="text-xs text-slate-500 mt-1">2024 limit: $7,000 (under 50) / $8,000 (50+)</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Years to Invest</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.years} onChange={(e) => handleChange('years', Math.max(1, parseInt(e.target.value) || 1))} className="metric-input pl-10" min="1" max="50" step="1" />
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
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Age</label>
              <input type="number" value={input.currentAge} onChange={(e) => handleChange('currentAge', Math.max(0, parseInt(e.target.value) || 0))} className="metric-input" min="0" max="100" step="1" />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Recommended: {result.recommendation === 'roth' ? 'Roth IRA' : 'Traditional IRA'}</p>
                <p className="text-4xl md:text-5xl font-bold">
                  {formatCurrency(result.recommendation === 'roth' ? result.roth.afterTaxValue : result.traditional.afterTaxValue)}
                </p>
                <p className="text-slate-400 text-sm mt-2">after-tax value — {formatCurrency(result.difference)} more than the other option</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Traditional — balance</span>
                    <span className="font-semibold">{formatCurrency(result.traditional.balance)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Traditional — after tax ({formatPercent(result.retirementTaxRate)})</span>
                    <span className="font-semibold">{formatCurrency(result.traditional.afterTaxValue)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Traditional — yearly tax deduction</span>
                    <span className="font-semibold">{formatCurrency(result.traditional.taxDeduction)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Roth — balance (tax-free)</span>
                    <span className="font-semibold">{formatCurrency(result.roth.balance)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Contribution used (2024 limit {formatCurrency(result.contributionLimit)})</span>
                    <span className="font-semibold">{formatCurrency(result.annualContribution)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="IRA Calculator"
                resultsData={[
                  `Recommended: ${result.recommendation === 'roth' ? 'Roth IRA' : 'Traditional IRA'}`,
                  `Traditional After-Tax Value: ${formatCurrency(result.traditional.afterTaxValue)}`,
                  `Roth After-Tax Value: ${formatCurrency(result.roth.afterTaxValue)}`,
                  `Difference: ${formatCurrency(result.difference)}`,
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
