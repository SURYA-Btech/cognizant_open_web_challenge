import type {
  BulkVerificationBatch,
  PatientVerificationInput,
  VerificationResult,
} from '@/types/verification';
import { API_CONFIG } from '@/utils/constants';
import { formatDate } from '@/utils/dates';
import { apiClient, delay } from './client';
import { mockStore, persistMockStore } from '../mocks/mockApi';

function evaluateMockPatient(input: PatientVerificationInput, batchId?: string): VerificationResult {
  const policy = mockStore.policies.find(
    (p) => p.policyNumber.toUpperCase() === input.policyNumber.trim().toUpperCase(),
  );
  const hospital = mockStore.hospitals.find((h) => h.id === input.hospitalId) ?? mockStore.hospitals[0];

  const baseRef = `VRF-2026-${Math.floor(600 + Math.random() * 399)}`;

  if (!policy) {
    return {
      id: `VER-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      verificationReference: baseRef,
      patientId: input.patientId,
      patientName: input.patientName,
      policyNumber: input.policyNumber,
      insuranceCompany: input.insuranceCompany,
      treatmentCategory: input.treatmentCategory,
      admissionType: input.admissionType,
      policyStatus: 'Not Found',
      policyValidity: 'Record not found in mock registry',
      sumInsured: 0,
      availableCoverage: 0,
      networkStatus: hospital.networkStatus === 'Preferred' ? 'Preferred' : hospital.networkStatus === 'In-Network' ? 'In-Network' : 'Out of Network',
      coverageEligibility: 'Ineligible',
      verificationStatus: 'Additional Information Required',
      applicableWaitingPeriods: ['Unable to verify without valid policy number'],
      relevantExclusions: ['Policy number not matched'],
      additionalRequirements: ['Confirm policy number and holder ID'],
      checkedAt: new Date().toISOString(),
      note: 'Policy record not found. Verify policy number or submit manual query.',
      batchId,
    };
  }

  const isExpired = policy.status === 'Expired' || policy.status === 'Lapsed';
  const isPendingRenewal = policy.status === 'Pending Renewal';
  const isOutOfNetwork = hospital.networkStatus === 'Out of Network' || input.policyNumber === 'MS-10048';
  const isMaternityReview = input.treatmentCategory.toLowerCase().includes('maternity');

  let verificationStatus: VerificationResult['verificationStatus'] = 'Verified';
  let coverageEligibility: VerificationResult['coverageEligibility'] = 'Eligible';
  let note = 'Active policy verified. Treatment remains subject to pre-authorization review.';
  const additionalRequirements: string[] = [];

  if (isExpired) {
    verificationStatus = 'Expired';
    coverageEligibility = 'Ineligible';
    note = `Policy expired on ${formatDate(policy.expiryDate)}. Not eligible for cashless treatment.`;
    additionalRequirements.push('Request reinstatement or alternate coverage proof');
  } else if (isOutOfNetwork) {
    verificationStatus = 'Out of Network';
    coverageEligibility = 'Conditional';
    note = 'Policy is active, but facility/wing is out of network. Reimbursement route may apply.';
    additionalRequirements.push('Confirm transfer to preferred wing or reimbursement option');
  } else if (isPendingRenewal) {
    verificationStatus = 'Under Review';
    coverageEligibility = 'Additional Info Required';
    note = 'Policy renewal is pending. Confirm active grace/renewal receipt before planned admission.';
    additionalRequirements.push('Renewal payment receipt & specialist note');
  } else if (isMaternityReview) {
    verificationStatus = 'Additional Information Required';
    coverageEligibility = 'Conditional';
    note = 'Policy active; obstetric estimate required to validate maternity sub-limit.';
    additionalRequirements.push('Obstetrician estimate note', 'Dependent proof');
  }

  return {
    id: `VER-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    verificationReference: baseRef,
    patientId: input.patientId,
    patientName: input.patientName,
    policyNumber: policy.policyNumber,
    insuranceCompany: input.insuranceCompany,
    treatmentCategory: input.treatmentCategory,
    admissionType: input.admissionType,
    policyStatus: isExpired ? 'Expired' : isPendingRenewal ? 'Pending Renewal' : 'Active',
    policyValidity: `${formatDate(policy.startDate)} – ${formatDate(policy.expiryDate)}`,
    sumInsured: policy.sumInsured,
    availableCoverage: isExpired ? 0 : policy.remainingCoverage,
    networkStatus: isOutOfNetwork ? 'Out of Network' : hospital.networkStatus === 'Preferred' ? 'Preferred' : 'In-Network',
    coverageEligibility,
    verificationStatus,
    applicableWaitingPeriods: policy.waitingPeriods.map((w) => `${w.condition}: ${w.period} (${w.status})`),
    relevantExclusions: policy.exclusions.slice(0, 2),
    additionalRequirements,
    checkedAt: new Date().toISOString(),
    note,
    batchId,
  };
}

export const verificationService = {
  async getRecentVerifications(): Promise<VerificationResult[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<VerificationResult[]>('/eligibility/recent');
      return data;
    }
    await delay(250);
    return [...mockStore.verifications];
  },

  async verifySinglePatient(input: PatientVerificationInput): Promise<VerificationResult> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<VerificationResult>('/eligibility/verify', input);
      return data;
    }
    await delay(750);
    const result = evaluateMockPatient(input);
    mockStore.verifications.unshift(result);
    mockStore.agentLogs.unshift({
      id: `LOG-${Date.now()}`,
      traceId: `TRC-${Math.floor(91000 + Math.random() * 8000)}`,
      timestamp: new Date().toISOString(),
      sourceAgent: 'Hospital AI Agent',
      targetAgent: 'Policy Verification Agent',
      requestType: 'Single Patient Eligibility Check',
      portal: 'hospital',
      durationMs: 680,
      toolStatus: 'Success',
      summary: `Completed eligibility check ${result.verificationReference} (no PII logged).`,
    });
    persistMockStore();
    return result;
  },

  async verifyBulkPatients(
    records: PatientVerificationInput[],
    insuranceCompany: string,
    hospitalId = 'HOSP-01',
    simulatePartialFailure = false,
  ): Promise<BulkVerificationBatch> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<BulkVerificationBatch>('/eligibility/bulk', {
        insuranceCompany,
        hospitalId,
        records,
      });
      return data;
    }

    await delay(900);
    const requestId = `BLK-2026-${String(92 + mockStore.bulkBatches.length).padStart(3, '0')}`;
    const hospital = mockStore.hospitals.find((h) => h.id === hospitalId) ?? mockStore.hospitals[0];
    const nowTime = new Date().toTimeString().slice(0, 8);

    let failedCount = 0;
    const results = records.map((rec, index) => {
      if (simulatePartialFailure && index === records.length - 1) {
        failedCount += 1;
        return {
          id: `VER-FAIL-${Date.now()}-${index}`,
          verificationReference: `ERR-${requestId}-${index + 1}`,
          patientId: rec.patientId,
          patientName: rec.patientName,
          policyNumber: rec.policyNumber,
          insuranceCompany,
          treatmentCategory: rec.treatmentCategory,
          admissionType: rec.admissionType,
          policyStatus: 'Not Found' as const,
          policyValidity: 'Gateway timeout — retry record',
          sumInsured: 0,
          availableCoverage: 0,
          networkStatus: 'In-Network' as const,
          coverageEligibility: 'Additional Info Required' as const,
          verificationStatus: 'Under Review' as const,
          applicableWaitingPeriods: [],
          relevantExclusions: [],
          additionalRequirements: ['Temporary insurer gateway timeout — click Retry Failed'],
          checkedAt: new Date().toISOString(),
          note: 'Simulated transient communication error. Use Retry Failed Records.',
          batchId: requestId,
        };
      }
      return evaluateMockPatient({ ...rec, insuranceCompany, hospitalId }, requestId);
    });

    const verifiedCount = results.filter(
      (r) => r.verificationStatus === 'Verified' || r.verificationStatus === 'Active',
    ).length;
    const additionalInfoCount = results.filter(
      (r) => r.verificationStatus === 'Additional Information Required' || r.verificationStatus === 'Under Review',
    ).length;
    const ineligibleCount = results.filter(
      (r) => r.verificationStatus === 'Expired' || r.verificationStatus === 'Out of Network',
    ).length;

    const batch: BulkVerificationBatch = {
      requestId,
      insuranceCompany,
      hospitalId,
      hospitalName: hospital.name,
      submittedAt: new Date().toISOString(),
      status: failedCount > 0 ? 'Partial Failure' : 'Completed',
      totalRecords: records.length,
      verifiedCount,
      additionalInfoCount,
      ineligibleCount,
      failedCount,
      agentSteps: [
        { step: 'Hospital request received', status: 'completed', timestamp: nowTime, detail: `${records.length} records queued` },
        { step: 'Hospital identity verified', status: 'completed', timestamp: nowTime, detail: `${hospitalId} authorized` },
        { step: 'Insurance agent contacted', status: 'completed', timestamp: nowTime, detail: 'Hospital AI → Insurance AI (A2A)' },
        { step: 'Policy records checked', status: 'completed', timestamp: nowTime, detail: `${records.length} policy lookups run` },
        { step: 'Eligibility results received', status: 'completed', timestamp: nowTime, detail: failedCount ? `${failedCount} transient error(s)` : 'All rules evaluated' },
        { step: 'Consolidated report generated', status: 'completed', timestamp: nowTime, detail: 'Ready for review & CSV export' },
      ],
      results,
    };

    mockStore.bulkBatches.unshift(batch);
    mockStore.verifications.unshift(...results.slice(0, 5));
    mockStore.agentLogs.unshift({
      id: `LOG-${Date.now()}`,
      traceId: `TRC-${Math.floor(92000 + Math.random() * 7000)}`,
      timestamp: new Date().toISOString(),
      sourceAgent: 'Hospital AI Agent',
      targetAgent: 'Policy Verification Agent',
      requestType: `Bulk Eligibility Check (${records.length} Records)`,
      portal: 'hospital',
      durationMs: 1420,
      toolStatus: failedCount > 0 ? 'Warning' : 'Success',
      summary: `Batch ${requestId} processed: ${verifiedCount} verified, ${additionalInfoCount} info required, ${ineligibleCount} expired/out-of-network.`,
    });
    persistMockStore();
    return batch;
  },

  async getBulkBatches(): Promise<BulkVerificationBatch[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<BulkVerificationBatch[]>('/eligibility/requests');
      return data;
    }
    await delay(250);
    return [...mockStore.bulkBatches];
  },
};
