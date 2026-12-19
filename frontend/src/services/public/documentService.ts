import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from '@/services/api/client';
import type { ExtractedPolicyDetails } from './types';

export const SAMPLE_EXTRACTED_POLICY: ExtractedPolicyDetails = {
  policyNumber: 'MS-DEMO-2026-4819',
  insurer: 'MediSure Health (Demo)',
  planName: 'Family Shield Plus',
  policyHolder: 'Sample Policyholder',
  status: 'Active',
  sumInsured: 1000000,
  remainingBalance: 825000,
  validFrom: '2025-04-01',
  validUntil: '2027-03-31',
  coveredMembers: ['Self (35 yrs)', 'Spouse (33 yrs)', 'Child (6 yrs)'],
  roomRentLimit: 'Single Private AC Room (no sub-limit)',
  copay: '0% (No co-pay up to age 60)',
  deductible: '₹0',
  waitingPeriods: [
    { category: 'Initial Waiting Period (30 days)', duration: '30 days', status: 'Completed' },
    { category: 'Specified Illnesses (e.g., Cataract, Hernia)', duration: '24 months', status: 'In Progress' },
    { category: 'Pre-Existing Diseases (PED)', duration: '36 months', status: 'In Progress' },
  ],
  keyBenefits: [
    'Cashless hospitalization at 8,400+ network hospitals (Demo)',
    '60 days pre-hospitalization & 90 days post-hospitalization expenses',
    '100% automatic restoration of sum insured once per policy year',
    'Annual preventive health check-up included for adults',
    '500+ listed day-care procedures covered without 24-hr stay',
  ],
  keyExclusions: [
    'Cosmetic or aesthetic treatments unrelated to accidental injury',
    'Routine OPD consultations & dental care (unless rider added)',
    'Experimental, unproven, or non-approved therapies',
    'Hospitalizations within the first 30 days for non-accidental causes',
  ],
  sourceLabel: 'Sample Policy Extraction (Demo Mode)',
  isDemoExtraction: true,
};

export const documentService = {
  async analyzePolicyDocument(file?: File | null, manualPolicyNumber?: string): Promise<ExtractedPolicyDetails> {
    if (!API_CONFIG.useMocks) {
      const formData = new FormData();
      if (file) formData.append('file', file);
      if (manualPolicyNumber) formData.append('policyNumber', manualPolicyNumber);
      const { data } = await apiClient.post<ExtractedPolicyDetails>(
        '/public/documents/extract-policy',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      return data;
    }

    await delay(1100);
    return {
      ...SAMPLE_EXTRACTED_POLICY,
      policyNumber: manualPolicyNumber?.trim() || SAMPLE_EXTRACTED_POLICY.policyNumber,
      sourceLabel: file
        ? `Demo Extraction from "${file.name}" (metadata only — no file uploaded)`
        : manualPolicyNumber?.trim()
          ? `Demo Lookup for Policy "${manualPolicyNumber.trim()}"`
          : SAMPLE_EXTRACTED_POLICY.sourceLabel,
      isDemoExtraction: true,
    };
  },
};
