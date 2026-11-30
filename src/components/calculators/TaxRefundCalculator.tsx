import React, { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import {
  calculateTaxRefund,
  type TaxRefundResult,
  type TaxRefundFilingStatus,
} from '@/utils/formulas/taxRefund';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface TaxRefundInputState {
  income: number;
  filingStatus: TaxRefundFilingStatus;
  withholding: number;
  deductions: number;
  credits: number;
}

export const TaxRefundCalculator: React.FC = () => {
  const [input, setInput] = useState<TaxRefundInputState>({
    income: 75000,
    filingStatus: 'single',
    withholding: 15000,
    deductions: 0,
    credits: 0,
  });
  const [result, setResult] = useState<TaxRefundResult | null>(null);

  useEffect(() => {
    setResult(calculateTaxRefund(input.income, input.filingStatus, input.withholding, input.deductions, input.credits));
  }, [input]);

  const handleChange = (field: keyof TaxRefundInputState, value: number | TaxRefundFilingStatus) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Tax Details</h3>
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
              <select value={input.filingStatus} onChange={(e) => handleChange('filingStatus', e.target.value as TaxRefundFilingStatus)} className="metric-input">
                <option value="single">Single</option>
                <option value="married">Married Filing Jointly</option>
                <option value="hoh">Head of Household</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Federal Tax Withheld</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.withholding} onChange={(e) => handleChange('withholding', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Itemized Deductions (if above standard)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.deductions} onChange={(e) => handleChange('deductions', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Tax Credits</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.credits} onChange={(e) => handleChange('credits', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">{result.isRefund ? 'Estimated Refund' : 'Estimated Amount Owed'}</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(Math.abs(result.refund))}</p>
                <p className="text-slate-400 text-sm mt-2">based on {formatCurrency(result.withholding)} withheld</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Deduction Used</span>
                    <span className="font-semibold">{formatCurrency(result.deduction)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Taxable Income</span>
                    <span className="font-semibold">{formatCurrency(result.taxableIncome)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Tax Before Credits</span>
                    <span className="font-semibold">{formatCurrency(result.taxBeforeCredits)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Tax After Credits</span>
                    <span className="font-semibold">{formatCurrency(result.taxAfterCredits)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Effective Tax Rate</span>
                    <span className="font-semibold">{formatPercent(result.effectiveRate)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Marginal Tax Rate</span>
                    <span className="font-semibold">{formatPercent(result.marginalRate)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Tax Refund Calculator"
                resultsData={[
                  `${result.isRefund ? 'Estimated Refund' : 'Amount Owed'}: ${formatCurrency(Math.abs(result.refund))}`,
                  `Taxable Income: ${formatCurrency(result.taxableIncome)}`,
                  `Tax After Credits: ${formatCurrency(result.taxAfterCredits)}`,
                  `Effective Rate: ${formatPercent(result.effectiveRate)}`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="tax" />
            </>
          )}
        </div>
      </div>

      {result && result.bracketBreakdown.length > 0 && (
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Tax by Bracket</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-3 font-semibold text-slate-700">Rate</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Income in Bracket</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Tax</th>
                </tr>
              </thead>
              <tbody>
                {result.bracketBreakdown.map((row, i) => (
                  <tr key={i} className="border-b border-slate-100">
                    <td className="py-2 px-3">{formatPercent(row.rate)}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(row.taxableAmount)}</td>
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
