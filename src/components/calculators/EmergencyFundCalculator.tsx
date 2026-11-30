import React, { useState, useEffect } from 'react';
import { DollarSign, Users, Briefcase } from 'lucide-react';
import { formatCurrency } from '@/utils/calculations';
import {
  calculateEmergencyFund,
  calculateTimeToGoal,
  type EmergencyFundResult,
  type TimeToGoalResult,
} from '@/utils/formulas/emergencyFund';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface EmergencyFundInputState {
  monthlyExpenses: number;
  jobStability: number;
  dependents: number;
  dualIncome: boolean;
  currentSavings: number;
  monthlyContribution: number;
}

export const EmergencyFundCalculator: React.FC = () => {
  const [input, setInput] = useState<EmergencyFundInputState>({
    monthlyExpenses: 4000,
    jobStability: 3,
    dependents: 2,
    dualIncome: false,
    currentSavings: 5000,
    monthlyContribution: 500,
  });
  const [result, setResult] = useState<EmergencyFundResult | null>(null);
  const [timeToGoal, setTimeToGoal] = useState<TimeToGoalResult | null>(null);

  useEffect(() => {
    const fund = calculateEmergencyFund(input.monthlyExpenses, input.jobStability, input.dependents, input.dualIncome);
    setResult(fund);
    setTimeToGoal(calculateTimeToGoal(input.currentSavings, fund.recommendedAmount, input.monthlyContribution));
  }, [input]);

  const handleChange = (field: keyof EmergencyFundInputState, value: number | boolean) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Your Situation</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Expenses</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.monthlyExpenses} onChange={(e) => handleChange('monthlyExpenses', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Job Stability</label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <select value={input.jobStability} onChange={(e) => handleChange('jobStability', parseInt(e.target.value))} className="metric-input pl-10">
                  <option value={1}>Very unstable (freelance / gig)</option>
                  <option value={2}>Unstable</option>
                  <option value={3}>Moderate</option>
                  <option value={4}>Stable</option>
                  <option value={5}>Very stable (tenured / government)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Dependents</label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.dependents} onChange={(e) => handleChange('dependents', Math.max(0, parseInt(e.target.value) || 0))} className="metric-input pl-10" min="0" max="10" step="1" />
              </div>
            </div>
            <label className="flex items-center gap-3 text-sm font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={input.dualIncome}
                onChange={(e) => handleChange('dualIncome', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Dual income household
            </label>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Current Emergency Savings</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.currentSavings} onChange={(e) => handleChange('currentSavings', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Contribution</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.monthlyContribution} onChange={(e) => handleChange('monthlyContribution', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="50" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Recommended Emergency Fund</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.recommendedAmount)}</p>
                <p className="text-slate-400 text-sm mt-2">{result.monthsNeeded} months of expenses for your situation</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Minimum (3 months)</span>
                    <span className="font-semibold">{formatCurrency(result.minimumAmount)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Ideal (6 months)</span>
                    <span className="font-semibold">{formatCurrency(result.idealAmount)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Still Needed</span>
                    <span className="font-semibold">{timeToGoal ? formatCurrency(timeToGoal.remaining) : '—'}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Time to Reach Goal</span>
                    <span className="font-semibold">
                      {timeToGoal
                        ? timeToGoal.remaining <= 0
                          ? 'Goal reached'
                          : Number.isFinite(timeToGoal.monthsToGoal)
                            ? `${timeToGoal.yearsToGoal} yrs ${timeToGoal.remainingMonths} mos`
                            : 'Add a monthly contribution'
                        : '—'}
                    </span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Emergency Fund Calculator"
                resultsData={[
                  `Recommended Emergency Fund: ${formatCurrency(result.recommendedAmount)}`,
                  `Months of Expenses: ${result.monthsNeeded}`,
                  `Minimum (3 months): ${formatCurrency(result.minimumAmount)}`,
                  `Ideal (6 months): ${formatCurrency(result.idealAmount)}`,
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
