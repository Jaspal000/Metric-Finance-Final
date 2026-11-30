import React, { useState, useEffect } from 'react';
import { DollarSign, Percent } from 'lucide-react';
import { formatCurrency } from '@/utils/calculations';
import { compareMethods, type DebtMethodComparison, type DebtInput } from '@/utils/formulas/debtPayoff';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface DebtPayoffInputState {
  debt1Balance: number;
  debt1Rate: number;
  debt1Min: number;
  debt2Balance: number;
  debt2Rate: number;
  debt2Min: number;
  extraPayment: number;
}

const formatDuration = (months: number) => `${Math.floor(months / 12)} yrs ${months % 12} mos`;

export const DebtPayoffCalculator: React.FC = () => {
  const [input, setInput] = useState<DebtPayoffInputState>({
    debt1Balance: 5000,
    debt1Rate: 18,
    debt1Min: 150,
    debt2Balance: 10000,
    debt2Rate: 12,
    debt2Min: 200,
    extraPayment: 200,
  });
  const [result, setResult] = useState<DebtMethodComparison | null>(null);

  useEffect(() => {
    const debts: DebtInput[] = [
      { name: 'Debt 1', balance: input.debt1Balance, rate: input.debt1Rate / 100, minimumPayment: input.debt1Min },
      { name: 'Debt 2', balance: input.debt2Balance, rate: input.debt2Rate / 100, minimumPayment: input.debt2Min },
    ];
    setResult(compareMethods(debts, input.extraPayment));
  }, [input]);

  const handleChange = (field: keyof DebtPayoffInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  const debtFields = (prefix: 'debt1' | 'debt2', title: string) => (
    <div className="space-y-4">
      <h4 className="font-medium text-slate-800">{title}</h4>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Balance</label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input type="number" value={input[`${prefix}Balance`]} onChange={(e) => handleChange(`${prefix}Balance`, parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Interest Rate (APR)</label>
        <div className="relative">
          <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input type="number" value={input[`${prefix}Rate`]} onChange={(e) => handleChange(`${prefix}Rate`, parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="40" step="0.1" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Minimum Payment</label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input type="number" value={input[`${prefix}Min`]} onChange={(e) => handleChange(`${prefix}Min`, parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="10" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Your Debts</h3>
          <div className="space-y-8">
            {debtFields('debt1', 'Debt 1')}
            {debtFields('debt2', 'Debt 2')}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Extra Monthly Payment</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.extraPayment} onChange={(e) => handleChange('extraPayment', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="10" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Recommended Strategy: {result.recommendation === 'avalanche' ? 'Avalanche' : 'Snowball'}</p>
                <p className="text-4xl md:text-5xl font-bold">
                  {formatCurrency(result.recommendation === 'avalanche' ? result.avalanche.totalInterest : result.snowball.totalInterest)}
                </p>
                <p className="text-slate-400 text-sm mt-2">total interest — {formatCurrency(result.interestDifference)} less than the other method</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Avalanche (highest rate first)</span>
                    <span className="font-semibold">{formatDuration(result.avalanche.months)} · {formatCurrency(result.avalanche.totalInterest)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Snowball (smallest balance first)</span>
                    <span className="font-semibold">{formatDuration(result.snowball.months)} · {formatCurrency(result.snowball.totalInterest)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Interest Difference</span>
                    <span className="font-semibold">{formatCurrency(result.interestDifference)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Payoff Order (recommended)</span>
                    <span className="font-semibold">
                      {(result.recommendation === 'avalanche' ? result.avalanche : result.snowball).payoffOrder.map((p) => p.name).join(' → ')}
                    </span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Debt Payoff Calculator"
                resultsData={[
                  `Recommended: ${result.recommendation === 'avalanche' ? 'Avalanche' : 'Snowball'}`,
                  `Avalanche: ${formatDuration(result.avalanche.months)}, interest ${formatCurrency(result.avalanche.totalInterest)}`,
                  `Snowball: ${formatDuration(result.snowball.months)}, interest ${formatCurrency(result.snowball.totalInterest)}`,
                  `Interest Difference: ${formatCurrency(result.interestDifference)}`,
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
