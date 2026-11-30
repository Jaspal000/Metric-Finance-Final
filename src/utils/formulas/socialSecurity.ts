/**
 * Social Security Calculator Formula (pure TypeScript port)
 * Faithfully translated from static/js/formulas/social-security-formula.js
 * Estimates Social Security benefits using the PIA bend-point formula.
 */

// 2024 bend points (approximate, as in the original)
export const SS_FIRST_BEND_POINT = 1174;
export const SS_SECOND_BEND_POINT = 7078;

export interface BreakEvenResult {
  breakEvenAge: number | null;
  cumulativeEarly: Array<{ age: number; total: number }>;
  cumulativeFRA: Array<{ age: number; total: number }>;
}

/** Calculate break-even age for a claiming strategy. */
export function calculateBreakEven(benefit: number, claimingAge: number, fra: number): BreakEvenResult {
  const fraBenefit = benefit / (1 - (fra - claimingAge) * 12 * 0.005556);
  const cumulativeEarly: Array<{ age: number; total: number }> = [];
  const cumulativeFRA: Array<{ age: number; total: number }> = [];

  let earlyTotal = 0;
  let fraTotal = 0;
  let breakEvenAge: number | null = null;

  for (let age = claimingAge; age <= 100; age++) {
    if (age >= claimingAge) {
      earlyTotal += benefit * 12;
    }
    if (age >= fra) {
      fraTotal += fraBenefit * 12;
    }

    cumulativeEarly.push({ age, total: earlyTotal });
    cumulativeFRA.push({ age, total: fraTotal });

    if (breakEvenAge === null && fraTotal >= earlyTotal && age >= fra) {
      breakEvenAge = age;
    }
  }

  return {
    breakEvenAge,
    cumulativeEarly,
    cumulativeFRA,
  };
}

export interface SocialSecurityResult {
  aime: number;
  pia: number;
  claimingAge: number;
  fra: number;
  adjustmentFactor: number;
  monthlyBenefit: number;
  annualBenefit: number;
  comparison: {
    age62: number;
    fra: number;
    age70: number;
  };
  breakEvenAnalysis: BreakEvenResult;
}

export function calculateBenefit(aime: number, claimingAge: number, fra = 67): SocialSecurityResult {
  // Calculate PIA (Primary Insurance Amount)
  let pia = 0;

  if (aime <= SS_FIRST_BEND_POINT) {
    pia = aime * 0.90;
  } else if (aime <= SS_SECOND_BEND_POINT) {
    pia = (SS_FIRST_BEND_POINT * 0.90) +
          ((aime - SS_FIRST_BEND_POINT) * 0.32);
  } else {
    pia = (SS_FIRST_BEND_POINT * 0.90) +
          ((SS_SECOND_BEND_POINT - SS_FIRST_BEND_POINT) * 0.32) +
          ((aime - SS_SECOND_BEND_POINT) * 0.15);
  }

  // Apply claiming age adjustment
  const ageDiff = claimingAge - fra;
  let adjustmentFactor = 1;

  if (ageDiff < 0) {
    // Claiming early - reduction
    const monthsEarly = Math.abs(ageDiff) * 12;
    adjustmentFactor = 1 - (monthsEarly * 0.005556); // ~5/9 of 1% per month
  } else if (ageDiff > 0) {
    // Claiming late - increase
    const monthsLate = ageDiff * 12;
    adjustmentFactor = 1 + (monthsLate * 0.006667); // 2/3 of 1% per month
  }

  const monthlyBenefit = pia * adjustmentFactor;
  const annualBenefit = monthlyBenefit * 12;

  // Calculate benefit at different ages
  const age62Benefit = monthlyBenefit * (claimingAge === 62 ? 1 : Math.pow(1 - 0.005556 * 12, fra - 62));
  const fraBenefit = pia;
  const age70Benefit = pia * (1 + (0.006667 * 12 * 3)); // Max at age 70

  return {
    aime: Math.round(aime * 100) / 100,
    pia: Math.round(pia * 100) / 100,
    claimingAge,
    fra,
    adjustmentFactor: Math.round(adjustmentFactor * 10000) / 10000,
    monthlyBenefit: Math.round(monthlyBenefit * 100) / 100,
    annualBenefit: Math.round(annualBenefit * 100) / 100,
    comparison: {
      age62: Math.round(age62Benefit * 100) / 100,
      fra: Math.round(fraBenefit * 100) / 100,
      age70: Math.round(age70Benefit * 100) / 100,
    },
    breakEvenAnalysis: calculateBreakEven(monthlyBenefit, claimingAge, fra),
  };
}

/** Calculate AIME from annual earnings (top 35 years). */
export function calculateAIME(earnings: number[]): number {
  // Sort and take top 35 years
  const top35 = earnings
    .filter(e => e > 0)
    .sort((a, b) => b - a)
    .slice(0, 35);

  const totalEarnings = top35.reduce((sum, e) => sum + e, 0);
  const aime = totalEarnings / (35 * 12);

  return Math.round(aime * 100) / 100;
}
