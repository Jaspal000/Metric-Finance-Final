import React, { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import { formatCurrency, formatPercent } from '@/utils/calculations';
import { calculateNetWorth, type NetWorthResult } from '@/utils/formulas/netWorth';
import { GeneratePDF } from '../GeneratePDF';
import { AffiliateCTA } from '../AffiliateCTA';

interface NetWorthInputState {
  cash: number;
  investments: number;
  retirement: number;
  realEstate: number;
  vehicles: number;
  mortgage: number;
  carLoans: number;
  studentLoans: number;
  creditCards: number;
}

const ASSET_FIELDS: Array<{ key: keyof NetWorthInputState; label: string }> = [
  { key: 'cash', label: 'Cash & Savings' },
  { key: 'investments', label: 'Investments' },
  { key: 'retirement', label: 'Retirement Accounts' },
  { key: 'realEstate', label: 'Real Estate' },
  { key: 'vehicles', label: 'Vehicles' },
];

const LIABILITY_FIELDS: Array<{ key: keyof NetWorthInputState; label: string }> = [
  { key: 'mortgage', label: 'Mortgage' },
  { key: 'carLoans', label: 'Car Loans' },
  { key: 'studentLoans', label: 'Student Loans' },
  { key: 'creditCards', label: 'Credit Card Debt' },
];

export const NetWorthCalculator: React.FC = () => {
  const [input, setInput] = useState<NetWorthInputState>({
    cash: 10000,
    investments: 50000,
    retirement: 100000,
    realEstate: 300000,
    vehicles: 20000,
    mortgage: 250000,
    carLoans: 15000,
    studentLoans: 30000,
    creditCards: 5000,
  });
  const [result, setResult] = useState<NetWorthResult | null>(null);

  useEffect(() => {
    setResult(
      calculateNetWorth(
        {
          cash: input.cash,
          investments: input.investments,
          retirement: input.retirement,
          realEstate: input.realEstate,
          vehicles: input.vehicles,
          personalProperty: 0,
          otherAssets: 0,
        },
        {
          mortgage: input.mortgage,
          carLoans: input.carLoans,
          studentLoans: input.studentLoans,
          creditCards: input.creditCards,
          personalLoans: 0,
          otherDebts: 0,
        }
      )
    );
  }, [input]);

  const handleChange = (field: keyof NetWorthInputState, value: number) => {
    setInput((prev) => ({ ...prev, [field]: value }));
  };

  const field = ({ key, label }: { key: keyof NetWorthInputState; label: string }) => (
    <div key={key}>
      <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
      <div className="relative">
        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input type="number" value={input[key]} onChange={(e) => handleChange(key, parseFloat(e.target.value) || 0)} className="metric-input pl-10" min="0" step="500" />
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-2 gap-4 xl:gap-8">
        <div className="metric-card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Assets & Liabilities</h3>
          <div className="space-y-8">
            <div className="space-y-5">
              <h4 className="font-medium text-slate-800">Assets</h4>
              {ASSET_FIELDS.map(field)}
            </div>
            <div className="space-y-5">
              <h4 className="font-medium text-slate-800">Liabilities</h4>
              {LIABILITY_FIELDS.map(field)}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {result && (
            <>
              <div className="bg-slate-900 rounded-xl p-6 text-white">
                <p className="text-slate-400 text-sm mb-1">Your Net Worth</p>
                <p className="text-4xl md:text-5xl font-bold">{formatCurrency(result.netWorth)}</p>
                <p className="text-slate-400 text-sm mt-2">{result.ratios.netWorthStatus === 'positive' ? 'Positive net worth' : 'Negative net worth — focus on debt reduction'}</p>
              </div>
              <div className="metric-card p-6">
                <div className="space-y-3">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Assets</span>
                    <span className="font-semibold">{formatCurrency(result.assets.total)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Total Liabilities</span>
                    <span className="font-semibold">{formatCurrency(result.liabilities.total)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-600">Debt-to-Asset Ratio</span>
                    <span className="font-semibold">{formatPercent(result.ratios.debtToAsset)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-slate-600">Liquidity Ratio</span>
                    <span className="font-semibold">{formatPercent(result.ratios.liquidityRatio)}</span>
                  </div>
                </div>
                {result.assets.allocation.length > 0 && (
                  <div className="mt-5">
                    <h4 className="font-semibold text-slate-900 mb-2">Largest Asset</h4>
                    <p className="text-sm text-slate-600">
                      {result.assets.allocation[0].category} — {formatCurrency(result.assets.allocation[0].amount)} ({formatPercent(result.assets.allocation[0].percentage)} of assets)
                    </p>
                  </div>
                )}
              </div>
              <GeneratePDF
                variant="inline"
                calculatorName="Net Worth Calculator"
                resultsData={[
                  `Net Worth: ${formatCurrency(result.netWorth)}`,
                  `Total Assets: ${formatCurrency(result.assets.total)}`,
                  `Total Liabilities: ${formatCurrency(result.liabilities.total)}`,
                  `Debt-to-Asset Ratio: ${formatPercent(result.ratios.debtToAsset)}`,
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
