import { SAMPLE_POLICIES } from './publicPlansData';
import type { SamplePolicy } from './types';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from '@/services/api/client';
import { formatINR } from '@/utils/currency';

export interface ComparisonRow {
  key: string;
  label: string;
  values: string[];
  hasDifference: boolean;
}

export const policyComparisonService = {
  async getComparablePolicies(): Promise<SamplePolicy[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<SamplePolicy[]>('/public/policies');
      return data;
    }
    await delay(100);
    return [...SAMPLE_POLICIES];
  },

  buildComparisonRows(selected: SamplePolicy[]): ComparisonRow[] {
    const rowDefs: Array<{ key: string; label: string; getter: (p: SamplePolicy) => string }> = [
      { key: 'insurer', label: 'Insurer', getter: (p) => p.insurer },
      { key: 'category', label: 'Category', getter: (p) => p.category },
      { key: 'sumInsured', label: 'Default Sum Insured', getter: (p) => formatINR(p.defaultSumInsured, true) },
      { key: 'premium', label: 'Est. Annual Premium', getter: (p) => `${formatINR(p.baseAnnualPremium)} / yr` },
      { key: 'roomRent', label: 'Room Rent Limit', getter: (p) => p.roomRentLimit },
      { key: 'initialWait', label: 'Initial Waiting Period', getter: (p) => p.initialWaitingPeriod },
      { key: 'pedWait', label: 'Pre-Existing Disease (PED)', getter: (p) => p.pedWaitingPeriod },
      { key: 'specWait', label: 'Specified Illness Wait', getter: (p) => p.specifiedIllnessWait },
      { key: 'copay', label: 'Co-Payment', getter: (p) => p.copay },
      { key: 'deductible', label: 'Deductible', getter: (p) => p.deductible },
      { key: 'ncb', label: 'No-Claim Benefits (NCB)', getter: (p) => p.noClaimBonus },
      { key: 'network', label: 'Network Hospitals', getter: (p) => p.networkHospitals },
      { key: 'exclusions', label: 'Key Exclusions', getter: (p) => p.exclusions.slice(0, 2).join('; ') },
    ];

    return rowDefs.map((def) => {
      const values = selected.map(def.getter);
      const unique = new Set(values);
      return {
        key: def.key,
        label: def.label,
        values,
        hasDifference: unique.size > 1,
      };
    });
  },
};
