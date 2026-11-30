import React, { useState, useEffect } from 'react';
import { DollarSign, Percent } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import {
  calculatePayoff,
  compareScenarios,
  type CreditCardPayoffResult,
  type CreditCardComparison,
} from '@/utils/formulas/creditCardPayoff';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface CreditCardInputState {
  balance: number;
  apr: number;
  monthlyPayment: number;
}

const formatDuration = (months: number) => `${Math.floor(months / 12)} yrs ${months % 12} mos`;

export const CreditCardPayoffCalculator: React.FC = () => {
  const [input, setInput] = useState<CreditCardInputState>({
    balance: 5000,
    apr: 20,
    monthlyPayment: 200,
  });
  const [result, setResult] = useState<CreditCardPayoffResult | null>(null);
  const [boost, setBoost] = useState<CreditCardComparison | null>(null);

  useEffect(() => {
    setResult(calculatePayoff(input.balance, input.apr / 100, input.monthlyPayment));
    setBoost(compareScenarios(input.balance, input.apr / 100, input.monthlyPayment, input.monthlyPayment + 100));
  }, [input]);

  const handleChange = (field: keyof CreditCardInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Card Details</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Credit Card Balance</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.balance} onChange={(e) => handleChange('balance', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">APR</label>
              <div className="relative">
                <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.apr} onChange={(e) => handleChange('apr', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" max="40" step="0.1" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Payment</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.monthlyPayment} onChange={(e) => handleChange('monthlyPayment', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="10" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Time to Debt-Free</p>
                <p className="text-4xl md:text-5xl font-bold">{formatDuration(result.months)}</p>
                <p className="text-slate-400 text-sm mt-2">{formatCurrency(result.totalInterest)} in interest at {formatPercent(result.apr)} APR</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Interest Paid</span>
                    <span className="font-semibold">{formatCurrency(result.totalInterest)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Paid</span>
                    <span className="font-semibold">{formatCurrency(result.totalPaid)}</span>
                  </div>
                  {boost && (
                    <>
                      <div className="flex justify-between py-2 border-b border-slate-100">
                        <span className="text-slate-600">Pay {formatCurrency(boost.additionalMonthly)} more / month</span>
                        <span className="font-semibold">saves {formatCurrency(boost.interestSaved)}</span>
                      </div>
                      <div className="flex justify-between py-2">
                        <span className="text-slate-600">Debt-free sooner by</span>
                        <span className="font-semibold">{formatDuration(boost.monthsSaved)}</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Credit Card Payoff Calculator"
                resultsData={[
                  `Time to Debt-Free: ${formatDuration(result.months)}`,
                  `Total Interest: ${formatCurrency(result.totalInterest)}`,
                  `Total Paid: ${formatCurrency(result.totalPaid)}`,
                  `Balance: ${formatCurrency(result.balance)} at ${formatPercent(result.apr)} APR`,
                ].join('\n')}
              />
              <AffiliateCTA calculatorType="general" />
            </>
          )}
        </div>
      </div>

      {result && result.schedule.length > 0 && (
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Payoff Schedule (first {Math.min(12, result.schedule.length)} months)</h3>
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
                {result.schedule.slice(0, 12).map((row) => (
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
