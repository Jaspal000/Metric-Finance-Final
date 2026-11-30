import React, { Suspense, lazy } from 'react';
import { useParams, Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { FAQ } from '@/components/FAQ';
import { getCalculatorBySlug, getCalculatorsByRegion, getAllCalculators } from '@/data/regions';
import type { Region, FAQ as FAQType } from '@/types';
import { generateBreadcrumbSchema, generateCalculatorSchema } from '@/utils/seo';
import { ChevronRight, ArrowRight, Calculator } from 'lucide-react';

// Calculator components are code-split with React.lazy so each calculator
// ships as its own chunk and the initial bundle stays lean.
const calculatorComponents: Record<string, React.LazyExoticComponent<React.FC>> = {
  'us-mortgage': lazy(() => import('@/components/calculators/USMortgageCalculator')),
  'us-401k': lazy(() => import('@/components/calculators/FourOhOneKCalculator')),
  'us-tax': lazy(() => import('@/components/calculators/TaxCalculator')),
  'us-salary': lazy(() => import('@/components/calculators/SalaryCalculator')),
  'us-bmi': lazy(() => import('@/components/calculators/BMICalculator')),
  'us-compound': lazy(() => import('@/components/calculators/CompoundInterestCalculator')),
  'us-car': lazy(() => import('@/components/calculators/CarLoanCalculator')),
  'uk-stamp-duty': lazy(() => import('@/components/calculators/StampDutyCalculator')),
  'ca-mortgage': lazy(() => import('@/components/calculators/CanadaMortgageCalculator')),
  'au-home-loan': lazy(() => import('@/components/calculators/AustraliaHomeLoanCalculator')),
  // Ported from fin-calculators
  'us-dividend': lazy(() => import('@/components/calculators/DividendCalculator').then((m) => ({ default: m.DividendCalculator }))),
  'us-dca': lazy(() => import('@/components/calculators/DollarCostAveragingCalculator').then((m) => ({ default: m.DollarCostAveragingCalculator }))),
  'us-investment-return': lazy(() => import('@/components/calculators/InvestmentReturnCalculator').then((m) => ({ default: m.InvestmentReturnCalculator }))),
  'us-stock-return': lazy(() => import('@/components/calculators/StockReturnCalculator').then((m) => ({ default: m.StockReturnCalculator }))),
  'us-home-equity': lazy(() => import('@/components/calculators/HomeEquityCalculator').then((m) => ({ default: m.HomeEquityCalculator }))),
  'us-loan-payoff': lazy(() => import('@/components/calculators/LoanPayoffCalculator').then((m) => ({ default: m.LoanPayoffCalculator }))),
  'us-refinance': lazy(() => import('@/components/calculators/RefinanceCalculator').then((m) => ({ default: m.RefinanceCalculator }))),
  'us-budget': lazy(() => import('@/components/calculators/BudgetCalculator').then((m) => ({ default: m.BudgetCalculator }))),
  'us-credit-card-payoff': lazy(() => import('@/components/calculators/CreditCardPayoffCalculator').then((m) => ({ default: m.CreditCardPayoffCalculator }))),
  'us-debt-payoff': lazy(() => import('@/components/calculators/DebtPayoffCalculator').then((m) => ({ default: m.DebtPayoffCalculator }))),
  'us-emergency-fund': lazy(() => import('@/components/calculators/EmergencyFundCalculator').then((m) => ({ default: m.EmergencyFundCalculator }))),
  'us-net-worth': lazy(() => import('@/components/calculators/NetWorthCalculator').then((m) => ({ default: m.NetWorthCalculator }))),
  'us-ira': lazy(() => import('@/components/calculators/IRACalculator').then((m) => ({ default: m.IRACalculator }))),
  'us-retirement-income': lazy(() => import('@/components/calculators/RetirementIncomeCalculator').then((m) => ({ default: m.RetirementIncomeCalculator }))),
  'us-retirement-savings': lazy(() => import('@/components/calculators/RetirementSavingsCalculator').then((m) => ({ default: m.RetirementSavingsCalculator }))),
  'us-social-security': lazy(() => import('@/components/calculators/SocialSecurityCalculator').then((m) => ({ default: m.SocialSecurityCalculator }))),
  'us-capital-gains': lazy(() => import('@/components/calculators/CapitalGainsTaxCalculator').then((m) => ({ default: m.CapitalGainsTaxCalculator }))),
  'us-self-employment-tax': lazy(() => import('@/components/calculators/SelfEmploymentTaxCalculator').then((m) => ({ default: m.SelfEmploymentTaxCalculator }))),
  'us-tax-deferred': lazy(() => import('@/components/calculators/TaxDeferredCalculator').then((m) => ({ default: m.TaxDeferredCalculator }))),
  'us-tax-refund': lazy(() => import('@/components/calculators/TaxRefundCalculator').then((m) => ({ default: m.TaxRefundCalculator }))),
  'us-income-tax': lazy(() => import('@/components/calculators/IncomeTaxCalculator').then((m) => ({ default: m.IncomeTaxCalculator }))),
};

const faqData: Record<string, FAQType[]> = {
  'us-mortgage': [
    { question: 'What is PITI?', answer: 'PITI stands for Principal, Interest, Taxes, and Insurance. It represents the complete monthly cost of owning a home with a mortgage, including your loan payment, property taxes, and homeowners insurance.' },
    { question: 'How much should my down payment be?', answer: 'A typical down payment is 20% of the home price, which allows you to avoid Private Mortgage Insurance (PMI). However, many lenders accept down payments as low as 3-5% for qualified buyers.' },
    { question: 'What is PMI?', answer: 'Private Mortgage Insurance (PMI) is insurance that protects the lender if you default on your loan. It is typically required when your down payment is less than 20% of the home price.' },
    { question: 'Should I choose a 15-year or 30-year mortgage?', answer: 'A 15-year mortgage has higher monthly payments but lower total interest costs. A 30-year mortgage has lower monthly payments but higher total interest. Choose based on your budget and financial goals.' },
    { question: 'How can I lower my monthly mortgage payment?', answer: 'You can lower your payment by making a larger down payment, improving your credit score for a better interest rate, choosing a longer loan term, or buying a less expensive home.' },
  ],
  'us-401k': [
    { question: 'What is the 401(k) contribution limit for 2025?', answer: 'The employee contribution limit for 2025 is $23,500. If you are age 50 or older, you can contribute an additional $7,500 as a catch-up contribution.' },
    { question: 'How does employer matching work?', answer: 'Employer matching means your employer contributes to your 401(k) based on your contributions. A common formula is 50% match up to 6% of your salary. Always contribute enough to get the full match.' },
    { question: 'What is the difference between Traditional and Roth 401(k)?', answer: 'Traditional 401(k) contributions are pre-tax, reducing your taxable income now, but withdrawals are taxed in retirement. Roth 401(k) contributions are after-tax, but qualified withdrawals are tax-free.' },
    { question: 'When can I withdraw from my 401(k)?', answer: 'You can withdraw from your 401(k) penalty-free starting at age 59½. Withdrawals before this age typically incur a 10% early withdrawal penalty plus income taxes, with some exceptions.' },
    { question: 'What happens to my 401(k) if I change jobs?', answer: 'You have several options: leave it with your former employer, roll it over to your new employer\'s plan, roll it over to an IRA, or cash it out (not recommended due to taxes and penalties).' },
  ],
  'us-tax': [
    { question: 'What is the difference between marginal and effective tax rate?', answer: 'Your marginal tax rate is the rate you pay on your next dollar of income. Your effective tax rate is your total tax divided by your total income, representing your actual overall tax burden.' },
    { question: 'What is FICA tax?', answer: 'FICA (Federal Insurance Contributions Act) tax funds Social Security and Medicare. Employees pay 6.2% for Social Security (up to the wage base) and 1.45% for Medicare, matched by employers.' },
    { question: 'Should I take the standard deduction or itemize?', answer: 'Take the standard deduction if it is larger than your total itemized deductions. For 2025, the standard deduction is $14,600 for single filers and $29,200 for married couples filing jointly.' },
    { question: 'What tax bracket am I in?', answer: 'Your tax bracket depends on your filing status and taxable income. The US has seven tax brackets ranging from 10% to 37%. Use our calculator to find your specific bracket and effective rate.' },
    { question: 'How can I reduce my tax liability?', answer: 'You can reduce taxes by contributing to retirement accounts (401k, IRA), using Health Savings Accounts (HSAs), claiming eligible deductions and credits, and tax-loss harvesting in investment accounts.' },
  ],
  'us-salary': [
    { question: 'What is taken out of my paycheck?', answer: 'Typical deductions include federal income tax, state income tax, FICA (Social Security and Medicare), health insurance premiums, and retirement contributions.' },
    { question: 'How do I calculate my take-home pay?', answer: 'Start with your gross pay, then subtract all deductions including federal and state taxes, FICA, and any pre-tax benefits. Our calculator does this automatically for you.' },
    { question: 'What are pre-tax deductions?', answer: 'Pre-tax deductions are taken from your gross pay before taxes are calculated, reducing your taxable income. Common examples include 401(k) contributions, health insurance, and Flexible Spending Accounts.' },
    { question: 'How do allowances affect my paycheck?', answer: 'More allowances on your W-4 mean less tax withheld from each paycheck, resulting in higher take-home pay but potentially a smaller refund or owing taxes at year-end.' },
  ],
  'us-bmi': [
    { question: 'What is a healthy BMI?', answer: 'A healthy BMI ranges from 18.5 to 24.9. Below 18.5 is considered underweight, 25 to 29.9 is overweight, and 30 or above is obese.' },
    { question: 'Is BMI accurate for everyone?', answer: 'BMI is a screening tool and has limitations. It may not accurately reflect body composition for athletes, elderly individuals, or certain ethnic groups. Consult a healthcare provider for personalized assessment.' },
    { question: 'How do I calculate my BMI?', answer: 'BMI is calculated by dividing your weight in kilograms by your height in meters squared, or by using our calculator which handles the conversion for you.' },
  ],
  'us-compound': [
    { question: 'What is compound interest?', answer: 'Compound interest is interest earned on both your initial principal and the accumulated interest from previous periods. It allows your money to grow faster than simple interest.' },
    { question: 'What is the Rule of 72?', answer: 'The Rule of 72 is a quick way to estimate how long it will take for an investment to double. Divide 72 by your annual interest rate to get the approximate number of years.' },
    { question: 'How often should interest compound?', answer: 'More frequent compounding (daily vs. monthly vs. annually) results in slightly higher returns. However, the difference is usually small unless the principal is very large or the time period is very long.' },
    { question: 'What is a good rate of return?', answer: 'Historical average annual returns for the S&P 500 are around 10% before inflation. A conservative estimate for long-term planning is 6-7% after inflation.' },
  ],
  'us-car': [
    { question: 'What is a good APR for a car loan?', answer: 'A good APR depends on your credit score. Excellent credit (750+) may qualify for rates under 5%, while fair credit (650-699) might see rates of 8-12%.' },
    { question: 'Should I get a longer loan term for lower payments?', answer: 'Longer terms lower monthly payments but increase total interest paid. Aim for the shortest term you can comfortably afford to minimize total cost.' },
    { question: 'How much should I put down on a car?', answer: 'Aim for at least 20% down on a new car or 10% on a used car. This helps avoid being "upside down" (owing more than the car is worth).' },
  ],
  'uk-stamp-duty': [
    { question: 'What is Stamp Duty Land Tax (SDLT)?', answer: 'SDLT is a tax paid when purchasing property in England and Northern Ireland. The amount depends on the property price and your circumstances (first-time buyer, additional property, etc.).' },
    { question: 'Do first-time buyers pay stamp duty?', answer: 'First-time buyers pay no SDLT on properties up to £425,000. Between £425,001 and £625,000, they pay 5% on the portion above £425,000.' },
    { question: 'What is the additional property rate?', answer: 'If you already own a property and are buying another, a 3% surcharge applies to the entire purchase price on top of standard rates.' },
    { question: 'When do I pay stamp duty?', answer: 'SDLT must be paid within 14 days of completing your property purchase. Your solicitor usually handles this as part of the conveyancing process.' },
  ],
  'ca-mortgage': [
    { question: 'What is CMHC insurance?', answer: 'CMHC (Canada Mortgage and Housing Corporation) insurance protects lenders if you default. It is required for down payments less than 20% and is added to your mortgage balance.' },
    { question: 'How is Canadian mortgage interest calculated?', answer: 'Canadian mortgages use semi-annual compounding, different from monthly compounding in the US. This affects the effective interest rate and payment calculations.' },
    { question: 'What is the minimum down payment in Canada?', answer: 'For homes under $500,000, the minimum is 5%. For homes $500,000 to $999,999, it is 5% on the first $500,000 and 10% on the remainder. Homes $1M+ require 20% down.' },
    { question: 'What is mortgage amortization?', answer: 'Amortization is the total length of time to pay off your mortgage completely. Common terms are 25 or 30 years, though your actual mortgage term (before renewal) is typically 1-5 years.' },
  ],
  'au-home-loan': [
    { question: 'What is an offset account?', answer: 'An offset account is a transaction account linked to your mortgage. Money in this account reduces the interest charged on your loan while remaining accessible.' },
    { question: 'Should I pay weekly or monthly?', answer: 'Paying weekly or fortnightly can help you pay off your loan faster because you make the equivalent of 13 monthly payments per year instead of 12.' },
    { question: 'What is a comparison rate?', answer: 'A comparison rate includes the interest rate plus most fees and charges, giving you a better picture of the true cost of a loan. It helps compare different loan offers.' },
    { question: 'What is the typical home loan term in Australia?', answer: 'The standard home loan term in Australia is 25-30 years, though you can choose shorter terms for faster repayment.' },
  ],
  'us-dividend': [
    { question: 'What is dividend yield?', answer: 'Dividend yield is the annual dividend per share divided by the current share price, expressed as a percentage. A $2 annual dividend on a $50 stock is a 4% yield. It measures the income you receive relative to what you pay for the stock.' },
    { question: 'What is yield on cost?', answer: 'Yield on cost divides the current dividend by the price you originally paid, not today\'s price. If you bought at $40 and the dividend has grown to $2.40, your yield on cost is 6% even if the current yield is lower — it shows how dividend growth rewards long-term holders.' },
    { question: 'How does dividend reinvestment (DRIP) help?', answer: 'Reinvesting dividends buys additional shares, so future dividends are paid on a larger share count. In this calculator the reinvestment scenario uses each year\'s dividend income to buy shares at the current price, compounding both your shares and your income over time.' },
    { question: 'How often are dividends paid?', answer: 'Most US companies pay dividends quarterly, though some pay monthly or annually. This calculator works in annual terms — multiply a quarterly dividend by four to get the annual figure to enter.' },
  ],
  'us-dca': [
    { question: 'What is dollar cost averaging?', answer: 'Dollar cost averaging means investing a fixed amount at regular intervals regardless of price. You automatically buy more shares when prices are low and fewer when they are high, which smooths your average cost over time.' },
    { question: 'Is DCA better than lump sum investing?', answer: 'With a steadily rising market, lump sum usually ends higher because all the money is invested and compounding from day one — that is what this simulation shows under a constant expected return. DCA reduces the risk of investing everything just before a drop and is easier to stick to, which is why many investors still prefer it.' },
    { question: 'Does this simulation include market volatility?', answer: 'No. The projection uses a smooth expected return each month (annual return divided by 12) so you can compare the two strategies\' mechanics. Real markets are volatile, and volatility is exactly where DCA\'s price-averaging effect comes from.' },
    { question: 'How is the DCA balance calculated?', answer: 'Each month your contribution is added and the balance grows by the monthly return. The lump sum balance compounds the full amount for the entire period. The comparison shows total invested, final balance and return percentage for both.' },
  ],
  'us-investment-return': [
    { question: 'What is the difference between total return and CAGR?', answer: 'Total return is the overall percentage gained over the whole holding period. CAGR (compound annual growth rate) converts that into the steady yearly rate that would produce the same result, which makes investments held for different periods comparable.' },
    { question: 'Should dividends be included in investment returns?', answer: 'Yes — total return includes both price appreciation and income such as dividends. Ignoring dividends understates the performance of income-producing investments, so this calculator adds them to the final value before computing returns.' },
    { question: 'What is a good annualized return?', answer: 'It depends on the asset and period. Long-run US stock market returns have historically averaged roughly 7-10% per year before inflation, while bonds and cash average less. Use the annualized figure to compare your result against the alternatives you could have chosen.' },
    { question: 'What is doubling time?', answer: 'Doubling time estimates how long an investment takes to double at a given growth rate, using the rule of 72: 72 divided by the annual percentage rate. At an 8% CAGR, money doubles in about 9 years.' },
  ],
  'us-stock-return': [
    { question: 'What counts toward a stock\'s total return?', answer: 'Two things: capital gains (the change in share price times your shares) and dividends received. This calculator adds both and divides by your original investment to give the total return percentage.' },
    { question: 'How does dividend reinvestment change the result?', answer: 'If you reinvested dividends, this calculator converts them into additional shares at the average of your purchase and the current price, then values those shares at the current price. Reinvestment typically lifts long-term returns because the extra shares themselves appreciate and pay dividends.' },
    { question: 'Why is my return negative when the stock paid dividends?', answer: 'If the share price fell by more than the dividends you received, the capital loss outweighs the income and the total return is negative. Dividends cushion a falling stock but do not guarantee a profit.' },
    { question: 'Does this calculator include taxes or fees?', answer: 'No. It shows the gross return before capital gains tax, brokerage commissions and account fees. Use our Capital Gains Tax Calculator to estimate the tax on a profitable sale.' },
  ],
  'us-home-equity': [
    { question: 'How much equity can I actually borrow?', answer: 'Lenders cap total borrowing at a maximum loan-to-value (LTV) ratio, commonly 80%. Your available equity is home value times the max LTV minus your current mortgage balance — so a $500,000 home with a $350,000 mortgage at 80% LTV has $50,000 available, even though total equity is $150,000.' },
    { question: 'What is the difference between a HELOC and a home equity loan?', answer: 'A home equity loan pays a lump sum repaid with fixed payments. A HELOC is a revolving credit line you draw on as needed, usually with interest-only payments during the draw period. This calculator estimates both payment styles on the amount you could borrow.' },
    { question: 'What is combined loan-to-value (CLTV)?', answer: 'CLTV is all loans secured by the home divided by the home\'s value. Lenders use it to cap total borrowing — after borrowing your full available equity, your CLTV equals the maximum LTV you selected.' },
    { question: 'Does borrowing equity affect my mortgage?', answer: 'Your first mortgage payment stays the same; the HELOC or home equity loan is a separate payment. Your home secures both loans, so missed payments put the property at risk.' },
  ],
  'us-loan-payoff': [
    { question: 'How do extra payments save interest?', answer: 'Interest each month is charged on the remaining balance. An extra payment reduces the principal immediately, so every following month\'s interest charge is smaller and more of each regular payment goes to principal — the loan ends sooner and costs less.' },
    { question: 'How much sooner will I pay off my loan?', answer: 'It depends on the balance, rate and extra amount. On a $25,000 loan at 7.5% with a $500 payment, adding $100 a month cuts roughly 9 months and about $680 of interest in this calculator\'s amortization. Try your own numbers to see your exact figures.' },
    { question: 'Should I pay extra on this loan or invest instead?', answer: 'Paying extra earns a guaranteed return equal to the loan\'s interest rate. If the rate is higher than what you expect to earn investing (after tax and risk), extra payments usually win; if the loan is cheap, investing the difference may come out ahead.' },
    { question: 'Does this work for any loan type?', answer: 'Yes — the math is the same amortization used for personal loans, auto loans and other installment debt. Enter the current balance, APR and monthly payment. It assumes a fixed rate and no prepayment penalties.' },
  ],
  'us-refinance': [
    { question: 'What is the break-even point on a refinance?', answer: 'Break-even is closing costs divided by monthly savings. If refinancing costs $5,000 and saves $200 a month, you break even in 25 months — refinancing only pays off if you keep the loan longer than that.' },
    { question: 'How much rate difference justifies refinancing?', answer: 'A common rule of thumb is at least 0.5-1 percentage points, but the real test is the break-even point versus how long you will stay in the home. This calculator compares your exact payment, break-even and lifetime interest instead of relying on rules of thumb.' },
    { question: 'Why can total interest rise even when the payment falls?', answer: 'Extending the term restarts the clock: a new 30-year loan spreads payments over more years, so even at a lower rate you may pay more total interest. The calculator compares total interest on your remaining loan against the new loan so you can see the trade-off.' },
    { question: 'What counts as closing costs?', answer: 'Typical costs include lender origination fees, appraisal, title insurance, recording fees and prepaid items — often 2-5% of the loan amount. Enter the total your lender quotes so the break-even calculation is realistic.' },
  ],
  'us-budget': [
    { question: 'What is the 50/30/20 rule?', answer: 'It splits after-tax income into 50% needs (housing, utilities, groceries, transport, insurance, minimum debt payments), 30% wants (dining out, entertainment, hobbies) and 20% savings and extra debt payoff. It is a starting framework — adjust the targets to your cost of living.' },
    { question: 'Which expenses count as needs?', answer: 'In this calculator: housing, utilities, groceries, transportation, insurance and debt payments (minimums). Entertainment counts as a want, and savings is its own category. The comparison shows your actual split against the 50/30/20 targets.' },
    { question: 'What if my needs exceed 50%?', answer: 'That is common in high-cost areas. The fix is gradual: trim wants first, grow income, and move one or two percentage points at a time toward the targets. The category guidelines shown (such as housing around 30% of income) help you spot which line item is doing the damage.' },
    { question: 'Should I budget gross or net income?', answer: 'Net (take-home) income. The 50/30/20 percentages are designed for money that actually reaches your bank account, after tax and payroll deductions.' },
  ],
  'us-credit-card-payoff': [
    { question: 'Why does my balance fall so slowly at first?', answer: 'Interest is charged on the whole balance each month (balance x APR / 12). Early on, a large share of your payment covers interest; as the balance shrinks, the interest portion shrinks too and more of each payment attacks principal — progress accelerates.' },
    { question: 'How much does an extra $100 a month help?', answer: 'On a $5,000 balance at 20% APR paying $200 a month, adding $100 cuts the payoff from about 35 months to about 24 and saves roughly $390 of interest. The calculator runs this comparison automatically with your numbers.' },
    { question: 'What if my payment is less than the monthly interest?', answer: 'The balance grows instead of shrinking and the debt is never repaid on that payment. The schedule caps at 600 months in that case — increase the payment above the first month\'s interest (balance x APR / 12) to make progress.' },
    { question: 'How is the payoff time calculated?', answer: 'Month by month: interest is added to the balance, then your payment is subtracted, until the balance reaches zero. The total of all interest charges is your cost of carrying the debt.' },
  ],
  'us-debt-payoff': [
    { question: 'What is the avalanche method?', answer: 'You pay minimums on every debt and throw all extra money at the debt with the highest interest rate. It is mathematically the cheapest method — it minimizes total interest — which is why it usually wins the comparison.' },
    { question: 'What is the snowball method?', answer: 'You target the smallest balance first regardless of rate. Clearing a debt quickly gives an early win and frees its minimum payment to roll into the next debt, which many people find easier to stick with.' },
    { question: 'Which method should I choose?', answer: 'Avalanche costs less interest; snowball often keeps people motivated. In this calculator, if avalanche saves less than 5% more interest than snowball, the recommendation leans snowball because the cost difference is small. Compare both totals with your own debts and pick the one you will actually follow.' },
    { question: 'What happens to payments when a debt is paid off?', answer: 'Its minimum payment plus your extra payment roll into the next target debt — that rollover is what makes both methods accelerate. The simulation models this month by month, including interest on each remaining balance.' },
  ],
  'us-emergency-fund': [
    { question: 'How many months of expenses should I save?', answer: 'Three to six months is the standard range. This calculator starts at 3 months and adds more for unstable income (up to +3), moderate stability (+1) and dependents (+1, or +2 with more than two), then subtracts 1 for dual-income households — capped between 3 and 12 months.' },
    { question: 'Which expenses should the fund cover?', answer: 'Essential living costs: housing, utilities, groceries, insurance, transportation and minimum debt payments. Enter your monthly total for those essentials — not your full spending including discretionary items.' },
    { question: 'Where should I keep an emergency fund?', answer: 'Somewhere safe and instantly accessible, such as a high-yield savings account. It should not be invested in stocks, because emergencies often coincide with market drops and job losses.' },
    { question: 'How long will it take to build my fund?', answer: 'The calculator divides the amount you still need by your monthly contribution. Increasing the contribution or starting with a windfall (tax refund, bonus) shortens the timeline proportionally.' },
  ],
  'us-net-worth': [
    { question: 'How is net worth calculated?', answer: 'Net worth is everything you own (assets: cash, investments, retirement accounts, real estate, vehicles) minus everything you owe (liabilities: mortgage, car loans, student loans, credit cards). A positive result means your assets exceed your debts.' },
    { question: 'What is a good debt-to-asset ratio?', answer: 'Lower is better. The ratio is total liabilities divided by total assets; below 30-40% is generally comfortable, while above 50% means debts weigh heavily against what you own. It falls as you pay down debt or your assets grow.' },
    { question: 'What is the liquidity ratio shown here?', answer: 'It is your liquid assets (cash plus investments) divided by total liabilities, as a percentage. It shows how much of your debt could be covered quickly without selling property or vehicles.' },
    { question: 'How often should I calculate my net worth?', answer: 'Every 6-12 months is enough to track the trend. Net worth is a long-term scoreboard — the direction over years matters far more than month-to-month movements in home or investment values.' },
  ],
  'us-ira': [
    { question: 'What is the IRA contribution limit?', answer: 'For 2024 the limit used here is $7,000 per year, or $8,000 if you are 50 or older (including the $1,000 catch-up). If you enter a higher contribution, the calculator caps it at your limit.' },
    { question: 'Traditional or Roth — which is better?', answer: 'It mainly depends on tax rates. Traditional wins when your tax rate now is higher than in retirement (you deduct at the high rate and withdraw at the low rate). Roth wins when your retirement rate is equal or higher. This calculator runs both with your rates and shows the after-tax winner.' },
    { question: 'How is the growth calculated?', answer: 'Contributions are invested monthly and compounded at the monthly rate (annual return divided by 12) for the full period. The Traditional balance is then reduced by tax at your retirement rate; the Roth balance is tax-free on withdrawal.' },
    { question: 'What is the tax deduction figure?', answer: 'It is one year of contributions times your current tax rate — the approximate tax saved each year by deducting Traditional IRA contributions. Over a career that yearly saving is itself significant, especially if invested.' },
  ],
  'us-retirement-income': [
    { question: 'What is the 4% rule?', answer: 'A widely used guideline: withdraw 4% of your retirement savings in the first year, then adjust that amount for inflation each year. Historically that pace has made a portfolio last about 30 years. This calculator applies the withdrawal rate you choose to your savings for the monthly figure.' },
    { question: 'What income sources should I include?', answer: 'Savings withdrawals, Social Security, any pension, and other reliable income such as rental income or part-time work. Enter Social Security and pension as monthly amounts — check your Social Security estimate with our Social Security Calculator.' },
    { question: 'Why does the source breakdown matter?', answer: 'It shows dependence risk. If 80% of income comes from savings withdrawals, market swings matter a lot; guaranteed sources like Social Security and pensions do not fluctuate. A balanced mix is generally more resilient.' },
    { question: 'How much savings do I need for a target income?', answer: 'Work backwards: subtract guaranteed income (Social Security, pension) from your target monthly income, multiply the gap by 12, and divide by your withdrawal rate. At 4%, every $1,000 a month of gap needs about $300,000 of savings.' },
  ],
  'us-retirement-savings': [
    { question: 'How does this calculator decide if I am on track?', answer: 'It projects your savings to retirement age with monthly compounding, then compares the result with the savings required to fund your desired annual income under the 4% rule (income divided by 0.04). Meeting or beating that target means on track.' },
    { question: 'How is the required savings figure calculated?', answer: 'Desired annual retirement income divided by 0.04. Wanting $60,000 a year implies $1,500,000 of savings, because 4% of $1,500,000 is $60,000. It is a simplification — it ignores Social Security and pensions, which would reduce the amount you need from savings.' },
    { question: 'What does "extra monthly needed" mean?', answer: 'If there is a gap between projected and required savings, the calculator solves the annuity formula backwards for the additional monthly contribution that would close it by retirement age, at your expected return.' },
    { question: 'What return should I assume?', answer: 'Use a long-run average for your portfolio mix — diversified stock-heavy portfolios have historically returned more than bond-heavy ones, with more volatility. Try a conservative case (for example 5%) as well as an optimistic one to see the range.' },
  ],
  'us-social-security': [
    { question: 'What is AIME?', answer: 'Average Indexed Monthly Earnings: your earnings over your highest 35 years of work, indexed for wage growth and averaged into a monthly figure. You can find your earnings record and an AIME-based estimate on your Social Security statement.' },
    { question: 'How is the benefit (PIA) calculated?', answer: 'The bend-point formula replaces 90% of the first $1,174 of AIME, 32% of AIME between $1,174 and $7,078, and 15% above that (2024 bend points). The result is your Primary Insurance Amount — the benefit at full retirement age.' },
    { question: 'How much is my benefit reduced if I claim at 62?', answer: 'Claiming early reduces the PIA by about 5/9 of 1% for each month before full retirement age — roughly 30% at 62 with an FRA of 67. Delaying past FRA adds about 2/3 of 1% per month, up to about +24% at 70.' },
    { question: 'What is the break-even age?', answer: 'The age at which the cumulative benefits from delaying catch up with the head start from claiming early. If you live past break-even, delaying pays more in total; the calculator estimates it from your claiming age and full retirement age.' },
  ],
  'us-capital-gains': [
    { question: 'What is the difference between short-term and long-term capital gains?', answer: 'Assets held 12 months or more get long-term treatment: gains are taxed at 0%, 15% or 20% depending on your total income and filing status. Short-term gains are taxed as ordinary income; this calculator estimates them at a flat 22%.' },
    { question: 'How is the long-term rate chosen here?', answer: 'Your ordinary income plus the gain is compared with the 2024 bracket thresholds for your filing status (for example $47,025 and $518,900 for single filers). The bracket your total income falls into sets the rate applied to the gain.' },
    { question: 'What is the Net Investment Income Tax (NIIT)?', answer: 'An extra 3.8% tax on investment income for higher earners. It applies to the portion of the gain above $200,000 of income (single) or $250,000 (married filing jointly), and this calculator adds it when your total income crosses those thresholds.' },
    { question: 'What if I sell at a loss?', answer: 'A capital loss produces no capital gains tax. In practice losses can offset other gains and a limited amount of ordinary income each year, with the rest carried forward — the calculator simply shows zero tax for a loss.' },
  ],
  'us-self-employment-tax': [
    { question: 'What is the self-employment tax rate?', answer: '15.3% in total: 12.4% for Social Security and 2.9% for Medicare. It applies to 92.35% of your net self-employment earnings, which is why the effective rate on total earnings is a little lower than 15.3%.' },
    { question: 'Why is only 92.35% of my earnings taxed?', answer: 'Employees split FICA with their employer, and the employer half is not counted as wages. To mirror that, self-employed workers exclude 7.65% (the "employer" share) from the earnings subject to SE tax: 100% - 7.65% = 92.35%.' },
    { question: 'How do W-2 wages affect the calculation?', answer: 'Social Security tax stops at the 2024 wage base of $168,600. If you also have W-2 wages, they use up part of that base, so SE Social Security tax applies only to the remaining room. Medicare has no cap, and an extra 0.9% applies above $200,000 of taxable earnings.' },
    { question: 'What is the deductible portion?', answer: 'You may deduct half of your SE tax when computing income tax — it mirrors the employer half of FICA being a business expense. It reduces income tax, not the SE tax itself. The calculator also splits the total into four quarterly estimated payments.' },
  ],
  'us-tax-deferred': [
    { question: 'What is tax drag in a taxable account?', answer: 'In a taxable account, returns are taxed as they are earned. This calculator models that by subtracting your tax rate from each month\'s return before it compounds — over decades, that annual drag is the main reason taxable balances finish lower.' },
    { question: 'How is the Traditional account taxed at the end?', answer: 'Contributions went in pre-tax, so withdrawals are taxable. The model taxes the growth portion at your rate to give an after-tax value; in practice the full withdrawal (contributions plus growth) is taxed as income, so treat the figure as an estimate for comparison.' },
    { question: 'Why does the Roth finish equal to the Traditional pre-tax balance?', answer: 'Both compound at the same return with the same contributions in this model, so their balances match. The difference is tax treatment: the Roth balance is entirely yours, while the Traditional balance still owes tax — which is why the comparison uses after-tax values.' },
    { question: 'What does the advantage figure represent?', answer: 'The Traditional account\'s after-tax value minus the taxable account\'s final balance — the extra wealth created purely by sheltering returns from annual taxation over your time horizon.' },
  ],
  'us-tax-refund': [
    { question: 'How is my refund calculated?', answer: 'Your actual tax (income minus the larger of itemized or standard deduction, taxed bracket by bracket, minus credits) is compared with what was withheld from your pay. Withholding more than the tax produces a refund; withholding less means you owe the difference.' },
    { question: 'What standard deduction does this use?', answer: 'The 2024 amounts: $14,600 for single filers, $29,200 for married filing jointly and $21,900 for head of household. If your itemized deductions are higher, enter them and the calculator uses the larger figure.' },
    { question: 'What is the difference between effective and marginal tax rates?', answer: 'Your effective rate is total tax divided by total income — your average rate. Your marginal rate is the bracket rate on your last dollar of income, which is what an extra dollar of earnings would be taxed at.' },
    { question: 'Is a big refund a good thing?', answer: 'A refund means you lent the government money interest-free through over-withholding. Many people prefer adjusting withholding so more arrives in each paycheck instead — though a refund also works as forced savings for some.' },
  ],
  'us-income-tax': [
    { question: 'How do progressive tax brackets work?', answer: 'Each slice of taxable income is taxed at its own bracket rate: the first $11,600 at 10%, the next slice at 12%, and so on (2024 single brackets). Earning into a higher bracket never reduces your take-home pay, because only the income above the threshold gets the higher rate.' },
    { question: 'How is this different from the Federal Tax Calculator on this site?', answer: 'This calculator is federal income tax only, using the exact 2024 bracket schedules for single, married filing jointly and head of household — including separate head-of-household brackets. The Federal Tax Calculator uses 2025 brackets and additionally estimates FICA and state tax for a fuller take-home picture.' },
    { question: 'Should I take the standard deduction or itemize?', answer: 'Whichever is larger. For 2024 the standard deduction is $14,600 (single), $29,200 (married filing jointly) or $21,900 (head of household). The calculator automatically uses the bigger of your itemized total and the standard amount for your filing status.' },
    { question: 'What is my marginal tax rate?', answer: 'The rate on your highest slice of income — the bracket your taxable income reaches. The calculator reports it alongside your effective rate, which is your total tax divided by gross income and is always lower than the marginal rate in a progressive system.' },
  ],
};

const CalculatorPage: React.FC = () => {
  const { region, slug } = useParams<{ region: string; slug: string }>();
  const regionCode = (region || 'us') as Region;
  
  const calculator = getCalculatorBySlug(regionCode, slug || '');
  
  if (!calculator) {
    return <div>Calculator not found</div>;
  }

  const CalculatorComponent = calculatorComponents[calculator.id];
  const faqs = faqData[calculator.id] || [];
  
  // Related calculators: same region first; regions with few calculators
  // (uk/ca/au) are topped up with same-category tools, then flagship US
  // calculators, so every calculator page links to 3 related tools.
  const relatedCalculators = (() => {
    const picked = getCalculatorsByRegion(regionCode).filter(c => c.id !== calculator.id);
    if (picked.length < 3) {
      const seen = new Set(picked.map(c => c.id));
      seen.add(calculator.id);
      for (const candidate of getAllCalculators()) {
        if (picked.length >= 3) break;
        if (!seen.has(candidate.id) && candidate.category === calculator.category) {
          picked.push(candidate);
          seen.add(candidate.id);
        }
      }
      for (const fallbackId of ['us-mortgage', 'us-compound', 'us-tax']) {
        if (picked.length >= 3) break;
        const candidate = getAllCalculators().find(c => c.id === fallbackId);
        if (candidate && !seen.has(candidate.id)) {
          picked.push(candidate);
          seen.add(candidate.id);
        }
      }
    }
    return picked.slice(0, 3);
  })();

  const seo = {
    title: calculator.metaTitle,
    description: calculator.metaDescription,
    canonical: `https://jaspal000.github.io/metric-finance/${region}/${slug}`,
  };

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: 'https://jaspal000.github.io/metric-finance/' },
    { name: calculator.region.toUpperCase(), url: `https://jaspal000.github.io/metric-finance/${calculator.region}` },
    { name: calculator.name, url: `https://jaspal000.github.io/metric-finance/${calculator.region}/${calculator.slug}` },
  ]);

  const calculatorSchema = generateCalculatorSchema(
    calculator.name,
    calculator.description,
    `https://jaspal000.github.io/metric-finance/${calculator.region}/${calculator.slug}`
  );

  return (
    <>
      <SEO seo={seo} schema={[breadcrumbSchema, calculatorSchema]} />
      
      <main>
        {/* Breadcrumb */}
        <div className="bg-slate-50 border-b border-slate-200">
          <div className="metric-container py-4">
            <nav className="flex items-center gap-2 text-sm">
              <Link to="/" className="text-slate-500 hover:text-slate-700">Home</Link>
              <ChevronRight className="w-4 h-4 text-slate-400" />
              <Link to={`/${region}`} className="text-slate-500 hover:text-slate-700">
                {region?.toUpperCase()}
              </Link>
              <ChevronRight className="w-4 h-4 text-slate-400" />
              <span className="text-slate-900 font-medium">{calculator.name}</span>
            </nav>
          </div>
        </div>

        {/* Hero */}
        <section className="bg-white py-3 md:py-4">
          <div className="metric-container">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-50 rounded-full mb-3">
                <Calculator className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">
                  {calculator.category}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 mb-2">
                {calculator.name}
              </h1>
              <p className="text-base md:text-lg text-slate-600 leading-relaxed">
                {calculator.description}
              </p>
            </div>
          </div>
        </section>

        {/* Calculator */}
        <section className="py-6 md:py-10 bg-slate-50">
          <div className="metric-container">
            {CalculatorComponent && (
              <Suspense
                fallback={
                  <div className="metric-card p-6 text-center text-slate-500" aria-busy="true">
                    Loading calculator…
                  </div>
                }
              >
                <CalculatorComponent />
              </Suspense>
            )}
          </div>
        </section>

        {/* How It Works */}
        <section className="metric-section bg-white">
          <div className="metric-container">
            <div className="max-w-3xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6 text-center">
                How It Works
              </h2>
              {calculator.howItWorks && (
                <div className="mb-10">
                  <h3 className="text-lg font-semibold text-slate-900 mb-3 text-center">
                    How the {calculator.name} Works
                  </h3>
                  <p className="text-slate-600 leading-relaxed">{calculator.howItWorks}</p>
                </div>
              )}
              <div className="grid md:grid-cols-3 gap-8">
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-xl font-bold text-blue-600">1</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">Enter Your Details</h3>
                  <p className="text-sm text-slate-600">
                    Input your financial information into the calculator fields.
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-xl font-bold text-blue-600">2</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">Get Instant Results</h3>
                  <p className="text-sm text-slate-600">
                    See accurate calculations update in real-time as you type.
                  </p>
                </div>
                <div className="text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-xl font-bold text-blue-600">3</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 mb-2">Plan Your Future</h3>
                  <p className="text-sm text-slate-600">
                    Use the results to make informed financial decisions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        {faqs.length > 0 && (
          <section className="metric-section bg-slate-50">
            <div className="metric-container">
              <div className="max-w-3xl mx-auto">
                <FAQ faqs={faqs} />
              </div>
            </div>
          </section>
        )}

        {/* Related Calculators */}
        {relatedCalculators.length > 0 && (
          <section className="metric-section bg-white">
            <div className="metric-container">
              <h2 className="text-2xl font-bold text-slate-900 mb-8">
                Related Calculators
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                {relatedCalculators.map((calc) => (
                  <Link
                    key={calc.id}
                    to={`/${calc.region}/${calc.slug}`}
                    className="group p-6 bg-slate-50 rounded-xl hover:bg-blue-50 transition-colors"
                  >
                    <h3 className="font-semibold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                      {calc.name}
                    </h3>
                    <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                      {calc.description}
                    </p>
                    <span className="text-sm font-medium text-blue-600 flex items-center gap-1">
                      Calculate <ArrowRight className="w-4 h-4" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
};

export default CalculatorPage;
