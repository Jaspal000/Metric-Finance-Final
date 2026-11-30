import React, { useState, useEffect } from 'react';
import { DollarSign, Clock } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import {
  calculateCapitalGains,
  type CapitalGainsResult,
  type CapitalGainsFilingStatus,
} from '@/utils/formulas/capitalGainsTax';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface CapitalGainsInputState {
  purchasePrice: number;
  salePrice: number;
  holdingPeriod: number;
  filingStatus: CapitalGainsFilingStatus;
  ordinaryIncome: number;
}

export const CapitalGainsTaxCalculator: React.FC = () => {
  const [input, setInput] = useState<CapitalGainsInputState>({
    purchasePrice: 10000,
    salePrice: 15000,
    holdingPeriod: 18,
    filingStatus: 'single',
    ordinaryIncome: 75000,
  });
  const [result, setResult] = useState<CapitalGainsResult | null>(null);

  useEffect(() => {
    setResult(
      calculateCapitalGains(
        input.purchasePrice,
        input.salePrice,
        input.holdingPeriod,
        input.filingStatus,
        input.ordinaryIncome
      )
    );
  }, [input]);

  const handleChange = (field: keyof CapitalGainsInputState, value: number | CapitalGainsFilingStatus) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Sale Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Purchase Price (cost basis)</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.purchasePrice} onChange={(e) => handleChange('purchasePrice', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Sale Price</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.salePrice} onChange={(e) => handleChange('salePrice', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Holding Period (months)</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.holdingPeriod} onChange={(e) => handleChange('holdingPeriod', Math.max(0, parseInt(e.target.value) || 0))} className="metric-input pl-10" min="0" step="1" />
              </div>
              <p className="text-xs text-slate-500 mt-1">12+ months qualifies for long-term rates</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Filing Status</label>
              <select value={input.filingStatus} onChange={(e) => handleChange('filingStatus', e.target.value as CapitalGainsFilingStatus)} className="metric-input">
                <option value="single">Single</option>
                <option value="married">Married Filing Jointly</option>
                <option value="hoh">Head of Household</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Other Ordinary Income</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.ordinaryIncome} onChange={(e) => handleChange('ordinaryIncome', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="1000" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Total Capital Gains Tax</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.totalTax)}</p>
                <p className="text-slate-400 text-sm mt-2">
                  on a {formatCurrency(result.gain)} {result.isLongTerm ? 'long-term' : 'short-term'} gain
                </p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Capital Gain</span>
                    <span className="font-semibold">{formatCurrency(result.gain)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Gain Type</span>
                    <span className="font-semibold">{result.isLongTerm ? 'Long-term' : 'Short-term'}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Tax Rate Applied</span>
                    <span className="font-semibold">{formatPercent(result.taxRate)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Net Investment Income Tax (3.8%)</span>
                    <span className="font-semibold">{formatCurrency(result.niit)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Effective Rate on Gain</span>
                    <span className="font-semibold">{formatPercent(result.effectiveRate ?? 0)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Net Proceeds After Tax</span>
                    <span className="font-semibold">{formatCurrency(result.netProceeds)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Capital Gains Tax Calculator"
                resultsData={[
                  `Total Tax: ${formatCurrency(result.totalTax)}`,
                  `Capital Gain: ${formatCurrency(result.gain)} (${result.isLongTerm ? 'long-term' : 'short-term'})`,
                  `Tax Rate: ${formatPercent(result.taxRate)}`,
                  `Net Proceeds: ${formatCurrency(result.netProceeds)}`,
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
