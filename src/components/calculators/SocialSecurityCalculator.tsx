import React, { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import { formatCurrency } from '@/utils/calculations';
import { calculateBenefit, type SocialSecurityResult } from '@/utils/formulas/socialSecurity';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface SocialSecurityInputState {
  aime: number;
  claimingAge: number;
  fra: number;
}

export const SocialSecurityCalculator: React.FC = () => {
  const [input, setInput] = useState<SocialSecurityInputState>({
    aime: 5000,
    claimingAge: 67,
    fra: 67,
  });
  const [result, setResult] = useState<SocialSecurityResult | null>(null);

  useEffect(() => {
    setResult(calculateBenefit(input.aime, input.claimingAge, input.fra));
  }, [input]);

  const handleChange = (field: keyof SocialSecurityInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Benefit Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Average Indexed Monthly Earnings (AIME)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.aime} onChange={(e) => handleChange('aime', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
              <p className="text-xs text-slate-500 mt-1">Your average monthly earnings over your top 35 working years</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Claiming Age</label>
              <select value={input.claimingAge} onChange={(e) => handleChange('claimingAge', parseInt(e.target.value))} className="metric-input">
                {[62, 63, 64, 65, 66, 67, 68, 69, 70].map((age) => (
                  <option key={age} value={age}>{age}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Full Retirement Age</label>
              <select value={input.fra} onChange={(e) => handleChange('fra', parseInt(e.target.value))} className="metric-input">
                <option value={66}>66</option>
                <option value={67}>67</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Monthly Benefit at Age {result.claimingAge}</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.monthlyBenefit)}</p>
                <p className="text-slate-400 text-sm mt-2">{formatCurrency(result.annualBenefit)} per year</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Primary Insurance Amount (PIA)</span>
                    <span className="font-semibold">{formatCurrency(result.pia)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">If Claimed at 62</span>
                    <span className="font-semibold">{formatCurrency(result.comparison.age62)}/mo</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">At Full Retirement Age ({result.fra})</span>
                    <span className="font-semibold">{formatCurrency(result.comparison.fra)}/mo</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">If Delayed to 70</span>
                    <span className="font-semibold">{formatCurrency(result.comparison.age70)}/mo</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Break-Even Age vs FRA</span>
                    <span className="font-semibold">{result.breakEvenAnalysis.breakEvenAge ?? '—'}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Social Security Calculator"
                resultsData={[
                  `Monthly Benefit at ${result.claimingAge}: ${formatCurrency(result.monthlyBenefit)}`,
                  `Annual Benefit: ${formatCurrency(result.annualBenefit)}`,
                  `PIA: ${formatCurrency(result.pia)}`,
                  `At Age 70: ${formatCurrency(result.comparison.age70)}/mo`,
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
