/**
 * Accuracy verification harness.
 *
 * Runs the ORIGINAL static formula JS (static/js/formulas/*.js) and the new
 * pure TypeScript ports (src/utils/formulas/*.ts) on shared test cases and
 * deep-diffs every numeric output.
 *
 * Epsilon: numbers match when |a - b| <= 1e-9 * max(1, |a|, |b|).
 * NaN matches NaN; Infinity matches Infinity (same sign); strings/booleans
 * must be strictly equal; missing keys and explicit `undefined` are equal.
 *
 * Run: npx tsx scripts/verify-formulas.ts
 */
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const STATIC = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'static', 'js', 'formulas');

const load = (name: string) => require(join(STATIC, `${name}-formula.js`));

// ---- TS ports ----
import { calculateDividends, calculateYieldOnCost } from '../src/utils/formulas/dividend';
import { simulateDCA, calculateAverageCost } from '../src/utils/formulas/dollarCostAveraging';
import { calculateTotalReturn, calculateCAGR, calculateAnnualizedReturn, compareInvestments } from '../src/utils/formulas/investmentReturn';
import { calculateStockReturn, calculateCostBasis } from '../src/utils/formulas/stockReturn';
import { calculateEquity, calculateHELOCPayment } from '../src/utils/formulas/homeEquity';
import {
  calculatePayoff as tsLoanPayoff,
  compareScenarios as tsLoanCompare,
  calculateRequiredExtraPayment,
} from '../src/utils/formulas/loanPayoff';
import { calculateRefinance, estimateRemainingMonths } from '../src/utils/formulas/refinance';
import {
  calculate503020Budget,
  calculateZeroBasedBudget,
  calculateEnvelopeBudget,
  analyzeSpending,
} from '../src/utils/formulas/budget';
import {
  calculatePayoff as tsCCPayoff,
  calculateMinimumPayment,
  calculateRequiredPayment,
  compareScenarios as tsCCCompare,
} from '../src/utils/formulas/creditCardPayoff';
import {
  calculateAvalanche,
  calculateSnowball,
  compareMethods,
} from '../src/utils/formulas/debtPayoff';
import {
  calculateEmergencyFund,
  calculateTimeToGoal,
  calculateCoverage,
} from '../src/utils/formulas/emergencyFund';
import { calculateNetWorth, projectNetWorth, compareToBenchmarks } from '../src/utils/formulas/netWorth';
import { compareIRA, calculateIRAGrowth } from '../src/utils/formulas/ira';
import {
  calculateRetirementIncome,
  calculateRequiredSavings,
  projectRetirementYears,
} from '../src/utils/formulas/retirementIncome';
import { calculateRetirementSavings, calculateSavingsLongevity } from '../src/utils/formulas/retirementSavings';
import { calculateBenefit, calculateAIME } from '../src/utils/formulas/socialSecurity';
import { calculateCapitalGains } from '../src/utils/formulas/capitalGainsTax';
import { calculateSETax } from '../src/utils/formulas/selfEmploymentTax';
import { calculateTaxDeferredGrowth } from '../src/utils/formulas/taxDeferred';
import { calculateTaxRefund } from '../src/utils/formulas/taxRefund';
import { calculateIncomeTax } from '../src/utils/formulas/incomeTax';

// Existing Metric calculators (spot-verification; the 401k check below is a hard assertion)
import {
  calculateMortgage,
  calculateCompoundInterest,
  calculate401k,
} from '../src/utils/calculations';

// ---- Static originals ----
const Dividend = load('dividend');
const DCA = load('dollar-cost-averaging');
const InvRet = load('investment-return');
const StockRet = load('stock-return');
const HomeEq = load('home-equity');
const LoanPay = load('loan-payoff');
const Refi = load('refinance');
const Budget = load('budget');
const CCPay = load('credit-card-payoff');
const DebtPay = load('debt-payoff');
const Emerg = load('emergency-fund');
const NetWorth = load('net-worth');
const IRA = load('ira');
const RetInc = load('retirement-income');
const RetSav = load('retirement-savings');
const SocSec = load('social-security');
const CapGains = load('capital-gains-tax');
const SETax = load('self-employment-tax');
const TaxDef = load('tax-deferred');
const TaxRef = load('tax-refund');
const IncTax = load('income-tax');
const Mort = load('mortgage');
const CompInt = load('compound-interest');
const K401 = load('401k');

// ---- Deep diff ----
const EPS = 1e-9;
interface Mismatch { path: string; a: unknown; b: unknown }
function diff(a: unknown, b: unknown, path: string, out: Mismatch[]): void {
  if (typeof a === 'number' && typeof b === 'number') {
    if (Number.isNaN(a) && Number.isNaN(b)) return;
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      if (a !== b) out.push({ path, a, b });
      return;
    }
    const tol = EPS * Math.max(1, Math.abs(a), Math.abs(b));
    if (Math.abs(a - b) > tol) out.push({ path, a, b });
    return;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) { out.push({ path: `${path}.length`, a: a.length, b: b.length }); return; }
    a.forEach((v, i) => diff(v, b[i], `${path}[${i}]`, out));
    return;
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keys = new Set([...Object.keys(a as object), ...Object.keys(b as object)]);
    for (const k of keys) {
      const av = (a as Record<string, unknown>)[k];
      const bv = (b as Record<string, unknown>)[k];
      if (av === undefined && bv === undefined) continue;
      diff(av, bv, path ? `${path}.${k}` : k, out);
    }
    return;
  }
  if (a !== b) out.push({ path, a, b });
}

// ---- Case runner ----
interface Case { calc: string; label: string; original: () => unknown; port: () => unknown }
const cases: Case[] = [];
const C = (calc: string, label: string, original: () => unknown, port: () => unknown) =>
  cases.push({ calc, label, original, port });

// ===================== PORTED CALCULATORS =====================
// dividend
C('dividend', 'typical', () => Dividend.calculateDividends(50, 200, 2, 0.05, 10), () => calculateDividends(50, 200, 2, 0.05, 10));
C('dividend', 'edge-fractional', () => Dividend.calculateDividends(120.55, 37, 3.6, 0.03, 5), () => calculateDividends(120.55, 37, 3.6, 0.03, 5));
C('dividend', 'zero-growth-1yr', () => Dividend.calculateDividends(25, 100, 1, 0, 1), () => calculateDividends(25, 100, 1, 0, 1));
C('dividend', 'zero-dividend', () => Dividend.calculateDividends(50, 100, 0, 0.05, 10), () => calculateDividends(50, 100, 0, 0.05, 10));
C('dividend', 'yield-on-cost', () => Dividend.calculateYieldOnCost(40, 2), () => calculateYieldOnCost(40, 2));
// dca
C('dca', 'typical', () => DCA.simulateDCA(12000, 1000, 12, 0.08), () => simulateDCA(12000, 1000, 12, 0.08));
C('dca', 'edge-volatility', () => DCA.simulateDCA(6000, 250, 24, 0.05, 0.2), () => simulateDCA(6000, 250, 24, 0.05, 0.2));
C('dca', 'zero-return', () => DCA.simulateDCA(10000, 500, 10, 0), () => simulateDCA(10000, 500, 10, 0));
C('dca', 'average-cost', () => DCA.calculateAverageCost([{ amount: 1000, price: 50 }, { amount: 1000, price: 40 }]), () => calculateAverageCost([{ amount: 1000, price: 50 }, { amount: 1000, price: 40 }]));
// investment-return
C('investment-return', 'total-return-typical', () => InvRet.calculateTotalReturn(10000, 20000, 500), () => calculateTotalReturn(10000, 20000, 500));
C('investment-return', 'total-return-loss', () => InvRet.calculateTotalReturn(5000, 4000, 0), () => calculateTotalReturn(5000, 4000, 0));
C('investment-return', 'cagr-typical', () => InvRet.calculateCAGR(10000, 20500, 10), () => calculateCAGR(10000, 20500, 10));
C('investment-return', 'cagr-negative', () => InvRet.calculateCAGR(20000, 10000, 5), () => calculateCAGR(20000, 10000, 5));
C('investment-return', 'annualized', () => InvRet.calculateAnnualizedReturn(100, 10), () => calculateAnnualizedReturn(100, 10));
C('investment-return', 'compare', () => InvRet.compareInvestments([{ name: 'A', initial: 10000, final: 15000, dividends: 200, years: 5 }, { name: 'B', initial: 5000, final: 4800, years: 3 }]), () => compareInvestments([{ name: 'A', initial: 10000, final: 15000, dividends: 200, years: 5 }, { name: 'B', initial: 5000, final: 4800, years: 3 }]));
// stock-return
C('stock-return', 'typical', () => StockRet.calculateStockReturn(100, 100, 150, 200, false), () => calculateStockReturn(100, 100, 150, 200, false));
C('stock-return', 'reinvested', () => StockRet.calculateStockReturn(100, 100, 150, 200, true), () => calculateStockReturn(100, 100, 150, 200, true));
C('stock-return', 'loss', () => StockRet.calculateStockReturn(80.25, 250, 60.5, 0, false), () => calculateStockReturn(80.25, 250, 60.5, 0, false));
C('stock-return', 'cost-basis', () => StockRet.calculateCostBasis([{ price: 50, shares: 10 }, { price: 60, shares: 5 }]), () => calculateCostBasis([{ price: 50, shares: 10 }, { price: 60, shares: 5 }]));
// home-equity
C('home-equity', 'typical', () => HomeEq.calculateEquity(500000, 350000, 0.8), () => calculateEquity(500000, 350000, 0.8));
C('home-equity', 'zero-equity', () => HomeEq.calculateEquity(300000, 300000, 0.85), () => calculateEquity(300000, 300000, 0.85));
C('home-equity', 'high-ltv-cap', () => HomeEq.calculateEquity(750000, 100000, 0.9), () => calculateEquity(750000, 100000, 0.9));
C('home-equity', 'heloc-interest-only', () => HomeEq.calculateHELOCPayment(50000, 0.07, true), () => calculateHELOCPayment(50000, 0.07, true));
C('home-equity', 'heloc-amortized', () => HomeEq.calculateHELOCPayment(50000, 0.07, false), () => calculateHELOCPayment(50000, 0.07, false));
// loan-payoff
C('loan-payoff', 'payoff-typical', () => LoanPay.calculatePayoff(25000, 0.075, 500, 100), () => tsLoanPayoff(25000, 0.075, 500, 100));
C('loan-payoff', 'payoff-zero-rate', () => LoanPay.calculatePayoff(10000, 0, 300, 0), () => tsLoanPayoff(10000, 0, 300, 0));
C('loan-payoff', 'compare-typical', () => LoanPay.compareScenarios(25000, 0.075, 500, 100), () => tsLoanCompare(25000, 0.075, 500, 100));
C('loan-payoff', 'required-extra', () => LoanPay.calculateRequiredExtraPayment(25000, 0.075, 500, 36), () => calculateRequiredExtraPayment(25000, 0.075, 500, 36));
// refinance
C('refinance', 'typical', () => Refi.calculateRefinance(300000, 0.07, 2000, 0.055, 30, 5000), () => calculateRefinance(300000, 0.07, 2000, 0.055, 30, 5000));
C('refinance', 'zero-new-rate', () => Refi.calculateRefinance(200000, 0.065, 1500, 0, 15, 3000), () => calculateRefinance(200000, 0.065, 1500, 0, 15, 3000));
C('refinance', 'small-savings', () => Refi.calculateRefinance(150000, 0.08, 1400, 0.075, 20, 8000), () => calculateRefinance(150000, 0.08, 1400, 0.075, 20, 8000));
C('refinance', 'remaining-months', () => Refi.estimateRemainingMonths(300000, 0.07, 2000), () => estimateRemainingMonths(300000, 0.07, 2000));
// budget
C('budget', '503020-typical', () => Budget.calculate503020Budget(5000), () => calculate503020Budget(5000));
C('budget', '503020-zero', () => Budget.calculate503020Budget(0), () => calculate503020Budget(0));
C('budget', 'zero-based', () => Budget.calculateZeroBasedBudget(5000, { housing: 1500, food: 500, savings: 1000 }), () => calculateZeroBasedBudget(5000, { housing: 1500, food: 500, savings: 1000 }));
C('budget', 'envelope', () => Budget.calculateEnvelopeBudget(5000, { housing: 30, food: 15, fun: 10 }), () => calculateEnvelopeBudget(5000, { housing: 30, food: 15, fun: 10 }));
C('budget', 'analyze', () => Budget.analyzeSpending(5000, { housing: 1500, food: 800, transportation: 400, utilities: 300, savings: 900, debt: 500, other: 200 }), () => analyzeSpending(5000, { housing: 1500, food: 800, transportation: 400, utilities: 300, savings: 900, debt: 500, other: 200 }));
// credit-card-payoff
C('credit-card-payoff', 'typical', () => CCPay.calculatePayoff(5000, 0.20, 200), () => tsCCPayoff(5000, 0.20, 200));
C('credit-card-payoff', 'zero-apr', () => CCPay.calculatePayoff(1200, 0, 100), () => tsCCPayoff(1200, 0, 100));
C('credit-card-payoff', 'payment-below-interest', () => CCPay.calculatePayoff(8000, 0.299, 150), () => tsCCPayoff(8000, 0.299, 150));
C('credit-card-payoff', 'minimum-payment', () => CCPay.calculateMinimumPayment(5000, 0.20), () => calculateMinimumPayment(5000, 0.20));
C('credit-card-payoff', 'required-payment', () => CCPay.calculateRequiredPayment(5000, 0.20, 24), () => calculateRequiredPayment(5000, 0.20, 24));
C('credit-card-payoff', 'compare', () => CCPay.compareScenarios(5000, 0.2, 200, 350), () => tsCCCompare(5000, 0.2, 200, 350));
// debt-payoff
const debts1 = [
  { name: 'Debt 1', balance: 5000, rate: 0.18, minimumPayment: 150 },
  { name: 'Debt 2', balance: 10000, rate: 0.12, minimumPayment: 200 },
];
C('debt-payoff', 'compare-typical', () => DebtPay.compareMethods(debts1, 200), () => compareMethods(debts1, 200));
C('debt-payoff', 'avalanche-no-extra', () => DebtPay.calculateAvalanche(debts1, 0), () => calculateAvalanche(debts1, 0));
C('debt-payoff', 'snowball-single', () => DebtPay.calculateSnowball([{ name: 'Only', balance: 2000, rate: 0.1, minimumPayment: 100 }], 50), () => calculateSnowball([{ name: 'Only', balance: 2000, rate: 0.1, minimumPayment: 100 }], 50));
C('debt-payoff', 'zero-rates', () => DebtPay.compareMethods([{ name: 'A', balance: 1000, rate: 0, minimumPayment: 100 }, { name: 'B', balance: 500, rate: 0, minimumPayment: 50 }], 0), () => compareMethods([{ name: 'A', balance: 1000, rate: 0, minimumPayment: 100 }, { name: 'B', balance: 500, rate: 0, minimumPayment: 50 }], 0));
// emergency-fund
C('emergency-fund', 'typical', () => Emerg.calculateEmergencyFund(4000, 3, 2, false), () => calculateEmergencyFund(4000, 3, 2, false));
C('emergency-fund', 'low-stability-many-dependents', () => Emerg.calculateEmergencyFund(6000, 1, 4, false), () => calculateEmergencyFund(6000, 1, 4, false));
C('emergency-fund', 'stable-dual-income', () => Emerg.calculateEmergencyFund(3000, 5, 0, true), () => calculateEmergencyFund(3000, 5, 0, true));
C('emergency-fund', 'time-to-goal', () => Emerg.calculateTimeToGoal(5000, 16000, 500), () => calculateTimeToGoal(5000, 16000, 500));
C('emergency-fund', 'coverage', () => Emerg.calculateCoverage(12000, { housing: 1500, utilities: 200, groceries: 500, insurance: 300, transportation: 400, minimumDebtPayments: 200, entertainment: 300, dining: 200, shopping: 100, subscriptions: 50 }), () => calculateCoverage(12000, { housing: 1500, utilities: 200, groceries: 500, insurance: 300, transportation: 400, minimumDebtPayments: 200, entertainment: 300, dining: 200, shopping: 100, subscriptions: 50 }));
// net-worth
C('net-worth', 'typical', () => NetWorth.calculateNetWorth({ cash: 10000, investments: 50000, retirement: 100000, realEstate: 300000, vehicles: 20000, personalProperty: 0, otherAssets: 0 }, { mortgage: 250000, carLoans: 15000, studentLoans: 30000, creditCards: 5000, personalLoans: 0, otherDebts: 0 }), () => calculateNetWorth({ cash: 10000, investments: 50000, retirement: 100000, realEstate: 300000, vehicles: 20000, personalProperty: 0, otherAssets: 0 }, { mortgage: 250000, carLoans: 15000, studentLoans: 30000, creditCards: 5000, personalLoans: 0, otherDebts: 0 }));
C('net-worth', 'all-zero', () => NetWorth.calculateNetWorth({}, {}), () => calculateNetWorth({}, {}));
C('net-worth', 'negative', () => NetWorth.calculateNetWorth({ cash: 1000 }, { creditCards: 20000, studentLoans: 40000 }), () => calculateNetWorth({ cash: 1000 }, { creditCards: 20000, studentLoans: 40000 }));
C('net-worth', 'projection', () => NetWorth.projectNetWorth(100000, 20000, 0.07, 10), () => projectNetWorth(100000, 20000, 0.07, 10));
C('net-worth', 'benchmarks', () => NetWorth.compareToBenchmarks(150000, 40, 90000), () => compareToBenchmarks(150000, 40, 90000));

// ira
C('ira', 'typical', () => IRA.compareIRA(0.22, 0.15, 6000, 30, 0.07, 35), () => compareIRA(0.22, 0.15, 6000, 30, 0.07, 35));
C('ira', 'equal-rates', () => IRA.compareIRA(0.24, 0.24, 7000, 20, 0.06, 45), () => compareIRA(0.24, 0.24, 7000, 20, 0.06, 45));
C('ira', 'over-limit-catchup', () => IRA.compareIRA(0.12, 0.22, 9000, 25, 0.08, 52), () => compareIRA(0.12, 0.22, 9000, 25, 0.08, 52));
C('ira', 'zero-contribution', () => IRA.compareIRA(0.22, 0.15, 0, 30, 0.07, 35), () => compareIRA(0.22, 0.15, 0, 30, 0.07, 35));
C('ira', 'growth', () => IRA.calculateGrowth(10000, 6000, 0.07, 10), () => calculateIRAGrowth(10000, 6000, 0.07, 10));
// retirement-income
C('retirement-income', 'typical', () => RetInc.calculateRetirementIncome(1000000, 2000, 0, 0, 0.04), () => calculateRetirementIncome(1000000, 2000, 0, 0, 0.04));
C('retirement-income', 'all-sources', () => RetInc.calculateRetirementIncome(500000, 1800, 1000, 500, 0.05), () => calculateRetirementIncome(500000, 1800, 1000, 500, 0.05));
C('retirement-income', 'required-savings', () => RetInc.calculateRequiredSavings(5000, 2000, 0, 0.04), () => calculateRequiredSavings(5000, 2000, 0, 0.04));
C('retirement-income', 'projection', () => RetInc.projectRetirementYears(1000000, 4000, 0.05, 0.025), () => projectRetirementYears(1000000, 4000, 0.05, 0.025));
// retirement-savings
C('retirement-savings', 'typical', () => RetSav.calculateRetirementSavings(35, 65, 50000, 500, 0.07, 60000), () => calculateRetirementSavings(35, 65, 50000, 500, 0.07, 60000));
C('retirement-savings', 'young-zero-start', () => RetSav.calculateRetirementSavings(25, 67, 0, 1000, 0.09, 80000), () => calculateRetirementSavings(25, 67, 0, 1000, 0.09, 80000));
C('retirement-savings', 'zero-return', () => RetSav.calculateRetirementSavings(40, 65, 20000, 300, 0, 50000), () => calculateRetirementSavings(40, 65, 20000, 300, 0, 50000));
C('retirement-savings', 'longevity-depletes', () => RetSav.calculateSavingsLongevity(500000, 30000, 0.05), () => calculateSavingsLongevity(500000, 30000, 0.05));
C('retirement-savings', 'longevity-infinite', () => RetSav.calculateSavingsLongevity(1000000, 20000, 0.05), () => calculateSavingsLongevity(1000000, 20000, 0.05));
// social-security
C('social-security', 'at-fra', () => SocSec.calculateBenefit(5000, 67, 67), () => calculateBenefit(5000, 67, 67));
C('social-security', 'claim-62', () => SocSec.calculateBenefit(3500, 62, 67), () => calculateBenefit(3500, 62, 67));
C('social-security', 'claim-70-high-aime', () => SocSec.calculateBenefit(8000, 70, 67), () => calculateBenefit(8000, 70, 67));
C('social-security', 'below-first-bend', () => SocSec.calculateBenefit(900, 65, 66), () => calculateBenefit(900, 65, 66));
C('social-security', 'aime-top35', () => SocSec.calculateAIME(Array(40).fill(60000)), () => calculateAIME(Array(40).fill(60000)));
// capital-gains-tax
C('capital-gains-tax', 'ltcg-typical', () => CapGains.calculateCapitalGains(10000, 15000, 18, 'single', 75000), () => calculateCapitalGains(10000, 15000, 18, 'single', 75000));
C('capital-gains-tax', 'loss', () => CapGains.calculateCapitalGains(50000, 40000, 24, 'married', 120000), () => calculateCapitalGains(50000, 40000, 24, 'married', 120000));
C('capital-gains-tax', 'short-term', () => CapGains.calculateCapitalGains(10000, 30000, 6, 'single', 90000), () => calculateCapitalGains(10000, 30000, 6, 'single', 90000));
C('capital-gains-tax', 'niit', () => CapGains.calculateCapitalGains(200000, 500000, 36, 'single', 400000), () => calculateCapitalGains(200000, 500000, 36, 'single', 400000));
C('capital-gains-tax', 'zero-gain', () => CapGains.calculateCapitalGains(10000, 10000, 12, 'hoh', 50000), () => calculateCapitalGains(10000, 10000, 12, 'hoh', 50000));
// self-employment-tax
C('self-employment-tax', 'typical', () => SETax.calculateSETax(60000, 0), () => calculateSETax(60000, 0));
C('self-employment-tax', 'additional-medicare', () => SETax.calculateSETax(250000, 0), () => calculateSETax(250000, 0));
C('self-employment-tax', 'with-other-wages', () => SETax.calculateSETax(150000, 50000), () => calculateSETax(150000, 50000));
C('self-employment-tax', 'zero', () => SETax.calculateSETax(0, 0), () => calculateSETax(0, 0));
// tax-deferred
C('tax-deferred', 'typical', () => TaxDef.calculateGrowth(10000, 500, 0.07, 30, 0.22), () => calculateTaxDeferredGrowth(10000, 500, 0.07, 30, 0.22));
C('tax-deferred', 'zero-initial', () => TaxDef.calculateGrowth(0, 200, 0.05, 10, 0.12), () => calculateTaxDeferredGrowth(0, 200, 0.05, 10, 0.12));
C('tax-deferred', 'roth-flag', () => TaxDef.calculateGrowth(50000, 0, 0.09, 20, 0.24, 'roth'), () => calculateTaxDeferredGrowth(50000, 0, 0.09, 20, 0.24, 'roth'));
// tax-refund
C('tax-refund', 'typical', () => TaxRef.calculateTaxRefund(75000, 'single', 15000, 0, 0), () => calculateTaxRefund(75000, 'single', 15000, 0, 0));
C('tax-refund', 'itemized-over-standard', () => TaxRef.calculateTaxRefund(120000, 'married', 20000, 30000, 2000), () => calculateTaxRefund(120000, 'married', 20000, 30000, 2000));
C('tax-refund', 'hoh', () => TaxRef.calculateTaxRefund(30000, 'hoh', 2000, 0, 500), () => calculateTaxRefund(30000, 'hoh', 2000, 0, 500));
C('tax-refund', 'zero-income', () => TaxRef.calculateTaxRefund(0, 'single', 0, 0, 0), () => calculateTaxRefund(0, 'single', 0, 0, 0));
// income-tax
C('income-tax', 'typical-single', () => IncTax.calculateIncomeTax(75000, 'single', 0), () => calculateIncomeTax(75000, 'single', 0));
C('income-tax', 'married-itemized', () => IncTax.calculateIncomeTax(150000, 'married', 40000), () => calculateIncomeTax(150000, 'married', 40000));
C('income-tax', 'hoh', () => IncTax.calculateIncomeTax(90000, 'hoh', 0), () => calculateIncomeTax(90000, 'hoh', 0));
C('income-tax', 'top-bracket', () => IncTax.calculateIncomeTax(800000, 'single', 0), () => calculateIncomeTax(800000, 'single', 0));
C('income-tax', 'zero-income', () => IncTax.calculateIncomeTax(0, 'single', 0), () => calculateIncomeTax(0, 'single', 0));

// ===================== RUNNER (ported) =====================
let passed = 0;
let failed = 0;
const failures: Array<{ calc: string; label: string; mismatches: Mismatch[] }> = [];
const perCalc = new Map<string, { total: number; passed: number }>();

for (const c of cases) {
  const rec = perCalc.get(c.calc) || { total: 0, passed: 0 };
  rec.total++;
  let original: unknown;
  let port: unknown;
  try { original = c.original(); } catch (e) { original = `THREW: ${(e as Error).message}`; }
  try { port = c.port(); } catch (e) { port = `THREW: ${(e as Error).message}`; }
  const mismatches: Mismatch[] = [];
  diff(original, port, '', mismatches);
  if (mismatches.length === 0) {
    passed++; rec.passed++;
    console.log(`PASS  ${c.calc} :: ${c.label}`);
  } else {
    failed++;
    failures.push({ calc: c.calc, label: c.label, mismatches: mismatches.slice(0, 8) });
    console.log(`FAIL  ${c.calc} :: ${c.label} (${mismatches.length} mismatches)`);
    for (const m of mismatches.slice(0, 8)) console.log(`      ${m.path}: original=${JSON.stringify(m.a)} port=${JSON.stringify(m.b)}`);
  }
  perCalc.set(c.calc, rec);
}

console.log('\n===== PER-CALCULATOR SUMMARY =====');
for (const [calc, rec] of [...perCalc.entries()].sort()) {
  console.log(`${calc}: ${rec.passed}/${rec.total} cases matched`);
}
console.log(`\nTOTAL: ${passed} passed, ${failed} failed, epsilon = 1e-9 relative`);

// ===================== SPOT CHECKS (existing Metric calculators) =====================
console.log('\n===== SPOT CHECKS: EXISTING METRIC CALCULATORS vs STATIC =====');
const spot: Record<string, unknown> = {};

// --- Mortgage: Metric calculateMortgage vs static mortgage formula ---
{
  const s = Mort.calculateMonthlyPayment(320000, 0.065, 30, 4800, 1200, 0);
  const m = calculateMortgage({ homePrice: 400000, downPayment: 80000, downPaymentPercent: 20, loanAmount: 320000, interestRate: 6.5, loanTerm: 30, propertyTax: 4800, homeInsurance: 1200, hoaFees: 0 });
  const sInterest = Mort.calculateTotalInterest(320000, s.principalInterest, 30);
  console.log(`[mortgage] monthly P&I static=${s.principalInterest} metric=${m.monthlyPrincipalInterest}`);
  console.log(`[mortgage] monthly tax static=${s.tax} metric=${m.monthlyPropertyTax}; insurance static=${s.insurance} metric=${m.monthlyInsurance}`);
  console.log(`[mortgage] total monthly static=${s.total} metric=${m.totalMonthlyPayment}`);
  console.log(`[mortgage] total interest static=${sInterest} metric=${m.totalInterestPaid} diff=${Math.abs(sInterest - m.totalInterestPaid).toFixed(2)}`);
  spot.mortgage = { staticMonthly: s, metricMonthly: { pi: m.monthlyPrincipalInterest, tax: m.monthlyPropertyTax, ins: m.monthlyInsurance, total: m.totalMonthlyPayment }, staticTotalInterest: sInterest, metricTotalInterest: m.totalInterestPaid };
  const s0 = Mort.calculateMonthlyPayment(120000, 0, 10, 0, 0, 0);
  const m0 = calculateMortgage({ homePrice: 150000, downPayment: 30000, downPaymentPercent: 20, loanAmount: 120000, interestRate: 0, loanTerm: 10, propertyTax: 0, homeInsurance: 0, hoaFees: 0 });
  console.log(`[mortgage zero-rate] monthly static=${s0.total} metric=${m0.totalMonthlyPayment}`);
  spot.mortgageZeroRate = { static: s0.total, metric: m0.totalMonthlyPayment };
}

// --- Compound interest: Metric vs static ---
{
  const s = CompInt.calculateCompoundInterest(10000, 500, 0.07, 20, 12);
  const m = calculateCompoundInterest({ principal: 10000, monthlyContribution: 500, annualRate: 7, years: 20, compoundFrequency: 'monthly' });
  console.log(`[compound] final static=${s.finalBalance} metric=${m.finalAmount} diff=${Math.abs(s.finalBalance - m.finalAmount).toFixed(2)} (Metric rounds results to whole dollars, static to cents)`);
  console.log(`[compound] contributions static=${s.totalContributions} metric=${m.totalContributions}; interest static=${s.totalInterest} metric=${m.totalInterest}`);
  const yearlyDiffs = m.yearlyBreakdown.map((row) => {
    const sy = s.yearlyData.find((y: { year: number }) => y.year === row.year);
    return sy ? Math.abs(sy.balance - row.balance) : null;
  });
  console.log(`[compound] max yearly-balance diff = ${Math.max(...(yearlyDiffs.filter((x) => x !== null) as number[])).toFixed(2)}; static yearlyData rows=${s.yearlyData.length} (incl. year 0), metric rows=${m.yearlyBreakdown.length}`);
  spot.compound = { staticFinal: s.finalBalance, metricFinal: m.finalAmount, staticInterest: s.totalInterest, metricInterest: m.totalInterest };
  const sQ = CompInt.calculateCompoundInterest(5000, 0, 0.05, 10, 4);
  const mQ = calculateCompoundInterest({ principal: 5000, monthlyContribution: 0, annualRate: 5, years: 10, compoundFrequency: 'quarterly' });
  console.log(`[compound quarterly] final static=${sQ.finalBalance} metric=${mQ.finalAmount} diff=${Math.abs(sQ.finalBalance - mQ.finalAmount).toFixed(2)}`);
  spot.compoundQuarterly = { static: sQ.finalBalance, metric: mQ.finalAmount };
}

// --- 401(k): Metric vs static — REAL ASSERTION (monthly compounding fix) ---
// Metric's calculate401k now uses the static model: each year's employee
// contribution and employer match are computed from that year's salary, split
// evenly across the 12 months, and the balance compounds monthly at
// annualReturn/12. Metric rounds outputs to whole dollars while the static
// formula rounds to cents, so the tolerance is $1 on the final balance and on
// both contribution totals. A mismatch fails the whole harness run.
let k401Failed = false;
{
  const TOL = 1; // dollars — display rounding only
  const k401Cases: Array<{ label: string; sArgs: [number, number, number, number, number, number, number, number]; mInput: Parameters<typeof calculate401k>[0] }> = [
    {
      label: 'standard',
      sArgs: [50000, 120000, 10, 50, 6, 0.07, 30, 0.03],
      mInput: { currentAge: 35, retirementAge: 65, currentSalary: 120000, contributionPercent: 10, employerMatchPercent: 50, employerMatchLimit: 6, currentBalance: 50000, annualReturn: 7, salaryIncrease: 3 },
    },
    {
      label: 'zero-return',
      sArgs: [10000, 80000, 6, 50, 6, 0, 35, 0.03],
      mInput: { currentAge: 30, retirementAge: 65, currentSalary: 80000, contributionPercent: 6, employerMatchPercent: 50, employerMatchLimit: 6, currentBalance: 10000, annualReturn: 0, salaryIncrease: 3 },
    },
    {
      label: 'below-match-limit',
      sArgs: [0, 60000, 3, 100, 6, 0.05, 20, 0],
      mInput: { currentAge: 40, retirementAge: 60, currentSalary: 60000, contributionPercent: 3, employerMatchPercent: 100, employerMatchLimit: 6, currentBalance: 0, annualReturn: 5, salaryIncrease: 0 },
    },
    {
      label: 'above-match-limit-no-raise',
      sArgs: [20000, 150000, 15, 50, 4, 0.08, 25, 0],
      mInput: { currentAge: 40, retirementAge: 65, currentSalary: 150000, contributionPercent: 15, employerMatchPercent: 50, employerMatchLimit: 4, currentBalance: 20000, annualReturn: 8, salaryIncrease: 0 },
    },
  ];
  const results: Record<string, unknown> = {};
  for (const kc of k401Cases) {
    const s = K401.calculate401k(...kc.sArgs);
    const m = calculate401k(kc.mInput);
    const dFinal = Math.abs(s.finalBalance - m.finalBalance);
    const dEmp = Math.abs(s.totalEmployeeContributions - m.totalContributions);
    const dMatch = Math.abs(s.totalEmployerContributions - m.employerContributions);
    const ok = dFinal <= TOL && dEmp <= TOL && dMatch <= TOL;
    if (!ok) k401Failed = true;
    console.log(`[401k ${kc.label}] final static=${s.finalBalance} metric=${m.finalBalance} diff=${dFinal.toFixed(2)}; employee diff=${dEmp.toFixed(2)}; employer diff=${dMatch.toFixed(2)} -> ${ok ? 'PASS' : 'FAIL'} (tolerance $${TOL})`);
    results[kc.label] = { staticFinal: s.finalBalance, metricFinal: m.finalBalance, diffFinal: dFinal, diffEmployee: dEmp, diffEmployer: dMatch, pass: ok };
  }
  console.log(`[401k] ASSERTION: ${k401Failed ? 'FAILED' : 'PASSED'} — Metric 401(k) matches the static monthly-compounding formula within display rounding on all cases.`);
  spot.k401 = { tolerance: TOL, pass: !k401Failed, cases: results };
}

writeFileSync(join(dirname(fileURLToPath(import.meta.url)), 'verify-output.json'), JSON.stringify({ passed, failed, failures, spot }, null, 2));
console.log('\nWrote scripts/verify-output.json');
process.exit(failed > 0 || k401Failed ? 1 : 0);
