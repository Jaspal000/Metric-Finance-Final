import React, { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import {
  calculateIncomeTax,
  type IncomeTaxResult,
  type IncomeTaxFilingStatus,
} from '@/utils/formulas/incomeTax';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface IncomeTaxInputState {
  income: number;
  filingStatus: IncomeTaxFilingStatus;
  deductions: number;
}

export const IncomeTaxCalculator: React.FC = () => {
  const [input, setInput] = useState<IncomeTaxInputState>({
    income: 75000,
    filingStatus: 'single',
    deductions: 0,
  });
  const [result, setResult] = useState<IncomeTaxResult | null>(null);

  useEffect(() => {
    setResult(calculateIncomeTax(input.income, input.filingStatus, input.deductions));
  }, [input]);

  const handleChange = (field: keyof IncomeTaxInputState, value: number | IncomeTaxFilingStatus) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Income Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Gross Income</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.income} onChange={(e) => handleChange('income', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="1000" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Filing Status</label>
              <select value={input.filingStatus} onChange={(e) => handleChange('filingStatus', e.target.value as IncomeTaxFilingStatus)} className="metric-input">
                <option value="single">Single</option>
                <option value="married">Married Filing Jointly</option>
                <option value="hoh">Head of Household</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Itemized Deductions (optional)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.deductions} onChange={(e) => handleChange('deductions', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
              <p className="text-xs text-slate-500 mt-1">The calculator uses the larger of itemized or standard deduction</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Federal Income Tax (2024 brackets)</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.totalTax)}</p>
                <p className="text-slate-400 text-sm mt-2">take-home pay {formatCurrency(result.takeHomePay)}</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Standard Deduction</span>
                    <span className="font-semibold">{formatCurrency(result.standardDeduction)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Deduction Used</span>
                    <span className="font-semibold">{formatCurrency(result.totalDeductions)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Taxable Income</span>
                    <span className="font-semibold">{formatCurrency(result.taxableIncome)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Effective Tax Rate</span>
                    <span className="font-semibold">{formatPercent(result.effectiveTaxRate)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Marginal Tax Rate</span>
                    <span className="font-semibold">{formatPercent(result.marginalTaxRate)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Income Tax Calculator"
                resultsData={[
                  `Federal Tax: ${formatCurrency(result.totalTax)}`,
                  `Taxable Income: ${formatCurrency(result.taxableIncome)}`,
                  `Effective Rate: ${formatPercent(result.effectiveTaxRate)}`,
                  `Take-Home Pay: ${formatCurrency(result.takeHomePay)}`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="tax" />
            </>
          )}
        </div>
      </div>

      {result && result.bracketDetails.length > 0 && (
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Tax by Bracket</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-3 font-semibold text-slate-700">Bracket</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Income in Bracket</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Tax</th>
                </tr>
              </thead>
              <tbody>
                {result.bracketDetails.map((row, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-2 px-3">{row.bracket}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(row.incomeInBracket)}</td>
                    <td className="py-2 px-3 text-right font-medium">{formatCurrency(row.tax)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
