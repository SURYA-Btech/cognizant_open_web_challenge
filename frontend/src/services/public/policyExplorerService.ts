import { SAMPLE_POLICIES } from './publicPlansData';
import type { SamplePolicy } from './types';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from '@/services/api/client';

export interface PolicyFilterCriteria {
  age: number;
  planType: 'individual' | 'family' | 'senior' | 'accident';
  members: number;
  sumInsured: number;
  durationYears: 1 | 2 | 3;
  requirement?: string;
}

export interface ScoredPolicyOption {
  policy: SamplePolicy;
  estimatedAnnualPremium: number;
  estimatedTotalPremium: number;
  matchReason: string;
}

export const policyExplorerService = {
  async getAllPolicies(): Promise<SamplePolicy[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<SamplePolicy[]>('/public/policies');
      return data;
    }
    await delay(150);
    return [...SAMPLE_POLICIES];
  },

  async explorePolicies(criteria: PolicyFilterCriteria): Promise<ScoredPolicyOption[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<ScoredPolicyOption[]>(
        '/public/policies/explore',
        criteria,
      );
      return data;
    }
    await delay(300);

    const categoryMap = {
      individual: ['Individual', 'Family Floater'],
      family: ['Family Floater'],
      senior: ['Senior Citizen', 'Family Floater'],
      accident: ['Accident'],
    };

    const allowed = categoryMap[criteria.planType];
    const filtered = SAMPLE_POLICIES.filter((p) => allowed.includes(p.category));
    const list = filtered.length > 0 ? filtered : SAMPLE_POLICIES;

    const ageFactor =
      criteria.age >= 60 ? 1.45 : criteria.age >= 45 ? 1.24 : criteria.age >= 35 ? 1.1 : 1.0;
    const memberFactor =
      criteria.planType === 'family' ? 1 + Math.max(0, criteria.members - 1) * 0.22 : 1.0;
    const multiYearDiscount = criteria.durationYears === 3 ? 0.1 : criteria.durationYears === 2 ? 0.06 : 0;

    return list
      .map((policy) => {
        const covRatio = criteria.sumInsured / policy.defaultSumInsured;
        const scaled = policy.baseAnnualPremium * Math.max(0.6, Math.pow(covRatio, 0.72));
        const annual = Math.round(scaled * ageFactor * memberFactor);
        const total = Math.round(annual * criteria.durationYears * (1 - multiYearDiscount));

        let matchReason = 'Matches your selected coverage category and sum insured tier.';
        if (criteria.planType === 'family' && policy.category === 'Family Floater') {
          matchReason = `Great fit for a family of ${criteria.members} with shared floater cover and restoration.`;
        } else if (criteria.planType === 'senior' && policy.category === 'Senior Citizen') {
          matchReason = 'Designed specifically for ages 60+ with shorter 24-month PED waiting period.';
        } else if (criteria.planType === 'accident') {
          matchReason = 'Zero waiting period Day-1 protection for accidental injury & disability.';
        } else if (criteria.requirement?.toLowerCase().includes('low')) {
          matchReason = 'Strong value-to-coverage ratio for cost-conscious shoppers.';
        }

        return {
          policy,
          estimatedAnnualPremium: annual,
          estimatedTotalPremium: total,
          matchReason,
        };
      })
      .sort((a, b) => a.estimatedAnnualPremium - b.estimatedAnnualPremium);
  },
};
