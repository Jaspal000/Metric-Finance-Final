import React, { useState, useEffect } from 'react';
import { DollarSign, Percent } from 'lucide-react';
import { formatCurrency } from '@/utils/calculations';
import { compareScenarios, type LoanPayoffComparison } from '@/utils/formulas/loanPayoff';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface LoanPayoffInputState {
  loanBalance: number;
  interestRate: number;
  monthlyPayment: number;
  extraPayment: number;
}

const formatDuration = (months: number) => `${Math.floor(months / 12)} yrs ${months % 12} mos`;

export const LoanPayoffCalculator: React.FC = () => {
  const [input, setInput] = useState<LoanPayoffInputState>({
    loanBalance: 25000,
    interestRate: 7.5,
    monthlyPayment: 500,
    extraPayment: 100,
  });
  const [result, setResult] = useState<LoanPayoffComparison | null>(null);

  useEffect(() => {
    setResult(compareScenarios(input.loanBalance, input.interestRate / 100, input.monthlyPayment, input.extraPayment));
  }, [input]);

  const handleChange = (field: keyof LoanPayoffInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Loan Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Loan Balance</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.loanBalance} onChange={(e) => handleChange('loanBalance', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Interest Rate (APR)</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.interestRate} onChange={(e) => handleChange('interestRate', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="40" step="0.1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Payment</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.monthlyPayment} onChange={(e) => handleChange('monthlyPayment', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="10" />
              </div>
            </div>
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
                <p className="text-slate-400 text-sm mb-1">Interest Saved with Extra Payments</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.interestSaved)}</p>
                <p className="text-slate-400 text-sm mt-2">and you finish {formatDuration(result.monthsSaved)} sooner</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Payoff Time (standard)</span>
                    <span className="font-semibold">{formatDuration(result.standard.months)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Payoff Time (with extra)</span>
                    <span className="font-semibold">{formatDuration(result.withExtra.months)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Interest (standard)</span>
                    <span className="font-semibold">{formatCurrency(result.standard.totalInterest)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Interest (with extra)</span>
                    <span className="font-semibold">{formatCurrency(result.withExtra.totalInterest)}</span>
                  </div>
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Loan Payoff Calculator"
                resultsData={[
                  `Interest Saved: ${formatCurrency(result.interestSaved)}`,
                  `Time Saved: ${formatDuration(result.monthsSaved)}`,
                  `Payoff with Extra: ${formatDuration(result.withExtra.months)}`,
                  `Total Interest with Extra: ${formatCurrency(result.withExtra.totalInterest)}`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="general" />
            </>
          )}
        </div>
      </div>

      {result && result.withExtra.schedule.length > 0 && (
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Payoff Schedule (with extra payments, first 12 months)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-2 px-3 font-semibold text-slate-700">Month</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Payment</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Principal</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Interest</th>
                  <th className="text-right py-2 px-3 font-semibold text-slate-700">Balance</th>
                </tr>
              </thead>
              <tbody>
                {result.withExtra.schedule.slice(0, 12).map((row) => (
                  <tr key={row.month} className="border-b border-slate-100">
                    <td className="py-2 px-3">{row.month}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(row.payment)}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(row.principal)}</td>
                    <td className="py-2 px-3 text-right">{formatCurrency(row.interest)}</td>
                    <td className="py-2 px-3 text-right font-medium">{formatCurrency(row.balance)}</td>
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
