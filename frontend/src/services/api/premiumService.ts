import type { PremiumQuoteRequest, PremiumQuoteResponse } from '@/types/policy';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { mockStore } from '../mocks/mockApi';

/**
 * Deterministic mock pricing engine (never calculated by an LLM).
 * Clearly marked as an illustrative estimate until FastAPI pricing engine connects.
 */
export const premiumService = {
  async calculateQuote(request: PremiumQuoteRequest): Promise<PremiumQuoteResponse> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<PremiumQuoteResponse>('/premiums/quote', request);
      return data;
    }

    await delay(500);
    const plan = mockStore.plans.find((p) => p.id === request.planId) ?? mockStore.plans[0];
    const coverageRatio = request.coverageAmount / plan.defaultCoverage;
    const basePremium = Math.round(plan.startingPremiumAnnual * Math.max(0.65, coverageRatio * 0.92));

    const maxAge = Math.max(request.customerAge, ...(request.memberAges.length ? request.memberAges : [0]));
    const ageFactor = maxAge >= 60 ? 0.48 : maxAge >= 45 ? 0.25 : maxAge >= 35 ? 0.1 : 0;
    const familyExtra = request.coverType === 'family' ? Math.max(0, request.memberCount - 1) * 2400 : 0;
    const cityMultiplier = ['Mumbai', 'Delhi NCR', 'Bengaluru'].includes(request.city) ? 0.08 : 0;
    const ageLoading = Math.round(basePremium * (ageFactor + cityMultiplier) + familyExtra);

    const addonPremium = request.addonIds.reduce((sum, id) => {
      const addon = plan.addons.find((a) => a.id === id);
      return sum + (addon ? addon.annualPrice : 0);
    }, 0);

    const discount = request.coverType === 'family' && request.memberCount >= 3 ? Math.round((basePremium + ageLoading) * 0.08) : 0;
    const subtotal = Math.max(0, basePremium + ageLoading + addonPremium - discount);
    const taxRatePercent = 18;
    const taxAmount = Math.round((subtotal * taxRatePercent) / 100);
    const totalEstimatedPremium = subtotal + taxAmount;

    return {
      quoteReference: `QT-2026-${Math.floor(10000 + Math.random() * 89999)}`,
      planName: plan.name,
      basePremium,
      ageLoading,
      addonPremium,
      discount,
      taxAmount,
      taxRatePercent,
      totalEstimatedPremium,
      generatedAt: new Date().toISOString(),
      disclaimer:
        'Illustrative demo estimate only. Final underwriting premium will be calculated by the authorized backend pricing engine.',
    };
  },
};
