import React, { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import {
  calculate503020Budget,
  analyzeSpending,
  type Budget503020Result,
  type SpendingAnalysisResult,
} from '@/utils/formulas/budget';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface BudgetInputState {
  monthlyIncome: number;
  housing: number;
  utilities: number;
  groceries: number;
  transportation: number;
  insurance: number;
  debtPayments: number;
  entertainment: number;
  savings: number;
}

const EXPENSE_FIELDS: Array<{ key: keyof BudgetInputState; label: string }> = [
  { key: 'housing', label: 'Housing (rent / mortgage)' },
  { key: 'utilities', label: 'Utilities' },
  { key: 'groceries', label: 'Groceries' },
  { key: 'transportation', label: 'Transportation' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'debtPayments', label: 'Debt Payments' },
  { key: 'entertainment', label: 'Entertainment' },
  { key: 'savings', label: 'Savings' },
];

export const BudgetCalculator: React.FC = () => {
  const [input, setInput] = useState<BudgetInputState>({
    monthlyIncome: 5000,
    housing: 1500,
    utilities: 200,
    groceries: 500,
    transportation: 400,
    insurance: 300,
    debtPayments: 400,
    entertainment: 300,
    savings: 500,
  });
  const [targets, setTargets] = useState<Budget503020Result | null>(null);
  const [analysis, setAnalysis] = useState<SpendingAnalysisResult | null>(null);
  const [actuals, setActuals] = useState({ needs: 0, wants: 0, total: 0, remaining: 0 });

  useEffect(() => {
    setTargets(calculate503020Budget(input.monthlyIncome));
    setAnalysis(
      analyzeSpending(input.monthlyIncome, {
        housing: input.housing,
        food: input.groceries,
        transportation: input.transportation,
        utilities: input.utilities,
        savings: input.savings,
        debt: input.debtPayments,
        other: input.insurance + input.entertainment,
      })
    );
    const needs = input.housing + input.utilities + input.groceries + input.transportation + input.insurance + input.debtPayments;
    const wants = input.entertainment;
    const total = needs + wants + input.savings;
    setActuals({ needs, wants, total, remaining: input.monthlyIncome - total });
  }, [input]);

  const handleChange = (field: keyof BudgetInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Income & Monthly Expenses</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Monthly Take-Home Income</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="number" value={input.monthlyIncome} onChange={(e) => handleChange('monthlyIncome', parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="100" />
              </div>
            </div>
            {EXPENSE_FIELDS.map(({ key, label }) => (
              <div key={key}>
                <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input type="number" value={input[key]} onChange={(e) => handleChange(key, parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="10" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {targets && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Left After Budgeted Spending</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(actuals.remaining)}</p>
                <p className="text-slate-400 text-sm mt-2">of {formatCurrency(input.monthlyIncome)} take-home pay</p>
              </div>
              <div className="metric-card p-6">
                <h4 className="font-semibold text-slate-900 mb-3">50/30/20 Targets vs Your Actuals</h4>
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Needs — target {formatPercent(50)}</span>
                    <span className="font-semibold">{formatCurrency(targets.categories.needs.amount)} <span className="text-slate-400 font-normal">/ actual {formatCurrency(actuals.needs)}</span></span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Wants — target {formatPercent(30)}</span>
                    <span className="font-semibold">{formatCurrency(targets.categories.wants.amount)} <span className="text-slate-400 font-normal">/ actual {formatCurrency(actuals.wants)}</span></span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Savings — target {formatPercent(20)}</span>
                    <span className="font-semibold">{formatCurrency(targets.categories.savings.amount)} <span className="text-slate-400 font-normal">/ actual {formatCurrency(input.savings)}</span></span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Total Budgeted</span>
                    <span className="font-semibold">{formatCurrency(actuals.total)}</span>
                  </div>
                </div>
                {analysis && (
                  <div className="mt-4 space-y-1">
                    {analysis.analysis.filter((a) => a.status === 'over').map((a) => (
                      <p key={a.category} className="text-sm text-amber-600">
                        {a.category[0].toUpperCase() + a.category.slice(1)} is {formatCurrency(a.difference)} over the guideline for your income.
                      </p>
                    ))}
                  </div>
                )}
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Budget Calculator"
                resultsData={[
                  `Monthly Income: ${formatCurrency(input.monthlyIncome)}`,
                  `Needs Target (50%): ${formatCurrency(targets.categories.needs.amount)} — Actual: ${formatCurrency(actuals.needs)}`,
                  `Wants Target (30%): ${formatCurrency(targets.categories.wants.amount)} — Actual: ${formatCurrency(actuals.wants)}`,
                  `Savings Target (20%): ${formatCurrency(targets.categories.savings.amount)} — Actual: ${formatCurrency(input.savings)}`,
                  `Remaining: ${formatCurrency(actuals.remaining)}`,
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
