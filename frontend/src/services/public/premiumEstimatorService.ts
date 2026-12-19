import { API_CONFIG } from '@/utils/constants';
import { apiClient } from '@/services/api/client';
import type { PremiumBreakdownPayload } from './types';

export interface PremiumEstimatorInput {
  age: number;
  planType: 'individual' | 'family';
  memberCount: number;
  sumInsured: number;
  durationYears: 1 | 2 | 3;
  cityTier: 'metro' | 'tier2' | 'tier3';
  includeCriticalIllness: boolean;
  includeAccidentCover: boolean;
  includeOpdPack: boolean;
  deductible: 0 | 10000 | 25000;
}

export interface PremiumEstimatorResult extends PremiumBreakdownPayload {
  annualizedEquivalent: number;
  chartData: Array<{ name: string; amount: number; fill: string }>;
}

/**
 * Pure deterministic illustrative premium estimator.
 * Never calculated by an LLM — ready to swap with Python FastAPI pricing endpoint.
 */
export function calculateEstimateSync(input: PremiumEstimatorInput): PremiumEstimatorResult {
  const effectiveMembers = input.planType === 'individual' ? 1 : Math.max(2, input.memberCount);

  // Base rate scaled by sum insured (relative to ₹5L baseline)
  const baseByCoverage: Record<number, number> = {
    300000: 6200,
    500000: 8400,
    1000000: 13200,
    1500000: 17400,
    2500000: 23800,
    5000000: 34500,
  };
  const baseAnnual = baseByCoverage[input.sumInsured] ?? Math.round((input.sumInsured / 100000) * 1350);

  // Age loading factor
  const agePercent =
    input.age >= 65
      ? 0.95
      : input.age >= 55
        ? 0.62
        : input.age >= 45
          ? 0.36
          : input.age >= 35
            ? 0.16
            : input.age >= 26
              ? 0.06
              : 0;
  const ageLoadingAnnual = Math.round(baseAnnual * agePercent);

  // Additional member loading for family floater
  const familyExtraAnnual =
    input.planType === 'family' ? (effectiveMembers - 1) * Math.round(2800 + input.age * 35) : 0;

  // City medical inflation adjustment
  const cityPercent = input.cityTier === 'metro' ? 0.1 : input.cityTier === 'tier2' ? 0.04 : 0;
  const cityLoadingAnnual = Math.round((baseAnnual + ageLoadingAnnual) * cityPercent);

  // Optional add-ons
  const addonsAnnual =
    (input.includeCriticalIllness ? 3100 : 0) +
    (input.includeAccidentCover ? 1400 : 0) +
    (input.includeOpdPack ? 2600 : 0);

  // Deductible discount
  const deductibleDiscountAnnual =
    input.deductible === 25000
      ? Math.round((baseAnnual + ageLoadingAnnual) * 0.18)
      : input.deductible === 10000
        ? Math.round((baseAnnual + ageLoadingAnnual) * 0.09)
        : 0;

  // Multi-year totals
  const rawBase = baseAnnual * input.durationYears;
  const rawAge = ageLoadingAnnual * input.durationYears;
  const rawFamily = familyExtraAnnual * input.durationYears;
  const rawCity = cityLoadingAnnual * input.durationYears;
  const rawAddons = addonsAnnual * input.durationYears;
  const rawDeductible = deductibleDiscountAnnual * input.durationYears;

  const preDiscount = rawBase + rawAge + rawFamily + rawCity + rawAddons;
  const multiYearRate = input.durationYears === 3 ? 0.1 : input.durationYears === 2 ? 0.06 : 0;
  const multiYearSavings = Math.round((preDiscount - rawDeductible) * multiYearRate);

  const familyBundleDiscount =
    input.planType === 'family' && effectiveMembers >= 4
      ? Math.round((rawBase + rawFamily) * 0.05)
      : 0;

  const totalDiscounts = rawDeductible + multiYearSavings + familyBundleDiscount;
  const subtotal = Math.max(2500, preDiscount - totalDiscounts);
  const gst = Math.round(subtotal * 0.18);
  const totalEstimated = subtotal + gst;

  const items: PremiumBreakdownPayload['items'] = [
    { label: `Base Coverage (${input.durationYears} yr${input.durationYears > 1 ? 's' : ''})`, amount: rawBase, kind: 'base' },
  ];
  if (rawAge > 0) items.push({ label: `Age Factor (Age ${input.age})`, amount: rawAge, kind: 'loading' });
  if (rawFamily > 0) {
    items.push({
      label: `Additional Members (${effectiveMembers - 1})`,
      amount: rawFamily,
      kind: 'loading',
    });
  }
  if (rawCity > 0) {
    items.push({
      label: `City Tier Adjustment (${input.cityTier === 'metro' ? 'Metro' : 'Tier-2'})`,
      amount: rawCity,
      kind: 'loading',
    });
  }
  if (rawAddons > 0) items.push({ label: 'Selected Add-on Riders', amount: rawAddons, kind: 'loading' });
  if (rawDeductible > 0) {
    items.push({
      label: `Voluntary Deductible Discount (₹${input.deductible.toLocaleString('en-IN')})`,
      amount: -rawDeductible,
      kind: 'discount',
    });
  }
  if (familyBundleDiscount > 0) {
    items.push({ label: 'Family Bundle Discount (5%)', amount: -familyBundleDiscount, kind: 'discount' });
  }
  if (multiYearSavings > 0) {
    items.push({
      label: `Multi-Year Tenure Savings (${Math.round(multiYearRate * 100)}%)`,
      amount: -multiYearSavings,
      kind: 'discount',
    });
  }
  items.push({ label: 'GST (18% illustrative)', amount: gst, kind: 'tax' });

  const factors: string[] = [
    `Eldest insured age (${input.age} yrs) applies a ${Math.round(agePercent * 100)}% risk band loading.`,
    `Sum insured of ₹${(input.sumInsured / 100000).toFixed(0)}L sets the base risk pool.`,
    input.cityTier === 'metro'
      ? 'Metro cities carry higher hospital tariff indices (+10%).'
      : input.cityTier === 'tier2'
        ? 'Tier-2 cities apply a moderate tariff index (+4%).'
        : 'Tier-3 / other cities have zero location surcharge.',
    input.durationYears > 1
      ? `${input.durationYears}-year policy term unlocks a ${Math.round(multiYearRate * 100)}% tenure discount.`
      : 'Switching to a 2 or 3-year tenure can save 6%–10% on base cost.',
  ];

  const chartData = [
    { name: 'Base Cover', amount: rawBase, fill: '#10243A' },
    { name: 'Risk & Members', amount: rawAge + rawFamily + rawCity, fill: '#2563EB' },
    { name: 'Add-ons', amount: rawAddons, fill: '#0D9488' },
    { name: 'GST (18%)', amount: gst, fill: '#64748B' },
  ].filter((d) => d.amount > 0);

  return {
    planName: input.planType === 'family' ? 'Family Floater Estimate' : 'Individual Health Estimate',
    coverageAmount: input.sumInsured,
    membersLabel:
      input.planType === 'family'
        ? `Family Floater (${effectiveMembers} members)`
        : '1 Individual Adult',
    durationYears: input.durationYears,
    items,
    subtotal,
    gst,
    totalEstimated,
    multiYearSavings,
    factors,
    annualizedEquivalent: Math.round(totalEstimated / input.durationYears),
    chartData,
    disclaimer:
      'Estimate only — not an official insurer quotation. Actual premiums depend on medical underwriting, insurer tariffs, and regulatory taxes.',
  };
}

export const premiumEstimatorService = {
  async estimate(input: PremiumEstimatorInput): Promise<PremiumEstimatorResult> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<PremiumEstimatorResult>(
        '/public/premium/estimate',
        input,
      );
      return data;
    }
    return calculateEstimateSync(input);
  },
};
