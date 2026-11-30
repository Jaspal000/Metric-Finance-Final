import React, { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import { calculateSETax, type SelfEmploymentTaxResult } from '@/utils/formulas/selfEmploymentTax';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface SelfEmploymentInputState {
  netEarnings: number;
  otherWages: number;
}

export const SelfEmploymentTaxCalculator: React.FC = () => {
  const [input, setInput] = useState<SelfEmploymentInputState>({
    netEarnings: 60000,
    otherWages: 0,
  });
  const [result, setResult] = useState<SelfEmploymentTaxResult | null>(null);

  useEffect(() => {
    setResult(calculateSETax(input.netEarnings, input.otherWages));
  }, [input]);

  const handleChange = (field: keyof SelfEmploymentInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Earnings Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Net Self-Employment Earnings</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.netEarnings} onChange={(e) => handleChange('netEarnings', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="500" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Other W-2 Wages (if any)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.otherWages} onChange={(e) => handleChange('otherWages', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="500" />
              </div>
              <p className="text-xs text-slate-500 mt-1">W-2 wages count toward the Social Security wage base ($168,600 in 2024)</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Total Self-Employment Tax</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.totalSETax)}</p>
                <p className="text-slate-400 text-sm mt-2">effective rate {formatPercent(result.effectiveRate)} of net earnings</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Taxable Earnings (92.35%)</span>
                    <span className="font-semibold">{formatCurrency(result.taxableEarnings)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Social Security (12.4%)</span>
                    <span className="font-semibold">{formatCurrency(result.socialSecurityTax)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Medicare (2.9%)</span>
                    <span className="font-semibold">{formatCurrency(result.medicareTax)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Additional Medicare (0.9%)</span>
                    <span className="font-semibold">{formatCurrency(result.additionalMedicareTax)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Deductible Portion (50%)</span>
                    <span className="font-semibold">{formatCurrency(result.deductiblePortion)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Quarterly Estimated Payment</span>
                    <span className="font-semibold">{formatCurrency(result.quarterlyPayment)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Self-Employment Tax Calculator"
                resultsData={[
                  `Total SE Tax: ${formatCurrency(result.totalSETax)}`,
                  `Social Security: ${formatCurrency(result.socialSecurityTax)}`,
                  `Medicare: ${formatCurrency(result.medicareTax)}`,
                  `Quarterly Payment: ${formatCurrency(result.quarterlyPayment)}`,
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
