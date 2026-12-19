import type { Claim, ClaimStatus, SubmitClaimRequest } from '@/types/claim';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { mockStore, persistMockStore } from '../mocks/mockApi';

export const claimService = {
  async getClaims(filters?: { customerId?: string; hospitalId?: string }): Promise<Claim[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Claim[]>('/claims', { params: filters });
      return data;
    }
    await delay(300);
    return mockStore.claims.filter((c) => {
      if (filters?.customerId && c.customerId !== filters.customerId) return false;
      if (filters?.hospitalId && c.hospitalId !== filters.hospitalId) return false;
      return true;
    });
  },

  async getClaimById(claimId: string): Promise<Claim> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Claim>(`/claims/${claimId}`);
      return data;
    }
    await delay(220);
    const found = mockStore.claims.find((c) => c.id === claimId || c.claimNumber === claimId);
    if (!found) throw new Error('Claim not found');
    return found;
  },

  async submitClaim(payload: SubmitClaimRequest, actorName = 'Surya Narayanan', customerId = 'CUST-101'): Promise<Claim> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<Claim>('/claims', payload);
      return data;
    }
    await delay(600);
    const hospital = mockStore.hospitals.find((h) => h.id === payload.hospitalId) ?? mockStore.hospitals[0];
    const today = new Date().toISOString().slice(0, 10);
    const claim: Claim = {
      id: `CLM-${mockStore.claims.length + 1}`,
      claimNumber: `CLM-2026-${4123 + mockStore.claims.length}`,
      policyNumber: payload.policyNumber,
      customerId,
      customerName: actorName,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      claimType: payload.claimType,
      treatmentCategory: payload.treatmentCategory,
      claimAmount: payload.claimAmount,
      outstandingAmount: payload.claimAmount,
      admissionDate: payload.admissionDate,
      dischargeDate: payload.dischargeDate,
      submittedDate: today,
      status: 'Submitted',
      documents: payload.documents.length ? payload.documents : ['Submitted_Claim_Form.pdf'],
      assignedTeam: payload.claimType === 'Cashless' ? 'Cashless Processing Desk' : payload.claimType === 'Accident' ? 'Accident Claims Team' : 'Reimbursement Unit A',
      remarks: payload.notes || 'Submitted via MediSure AI portal (mock workflow).',
      accidentDetails: payload.accidentDetails,
      timeline: [
        { step: 'Submitted', status: 'completed', date: today, note: 'Claim packet received.' },
        { step: 'Under Review', status: 'pending' },
        { step: 'Additional Information Required', status: 'pending' },
        { step: 'Assessment Completed', status: 'pending' },
        { step: 'Decision Issued', status: 'pending' },
        { step: 'Settlement Completed', status: 'pending' },
      ],
    };
    mockStore.claims.unshift(claim);
    mockStore.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      role: 'customer',
      title: 'Claim Submitted',
      message: `Claim ${claim.claimNumber} (${hospital.name}) has been submitted for authorized review.`,
      type: 'success',
      createdAt: new Date().toISOString(),
      read: false,
      link: '/customer/claims',
    });
    persistMockStore();
    return claim;
  },

  async reviewClaimAction(
    claimId: string,
    action: {
      status: ClaimStatus;
      reason: string;
      approvedAmount?: number;
      actor?: string;
    },
  ): Promise<Claim> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<Claim>(`/claims/${claimId}/review`, action);
      return data;
    }
    await delay(500);
    const claim = mockStore.claims.find((c) => c.id === claimId || c.claimNumber === claimId);
    if (!claim) throw new Error('Claim not found');
    claim.status = action.status;
    claim.remarks = action.reason;
    if (action.approvedAmount !== undefined) {
      claim.approvedAmount = action.approvedAmount;
      claim.deductions = Math.max(0, claim.claimAmount - action.approvedAmount);
      claim.outstandingAmount = action.status === 'Settlement Completed' ? 0 : action.approvedAmount;
    }
    const today = new Date().toISOString().slice(0, 10);
    claim.timeline.push({
      step: `${action.status} (Mock Workflow)`,
      status: action.status === 'Rejected' ? 'rejected' : action.status === 'Additional Information Required' ? 'warning' : 'completed',
      date: today,
      note: action.reason,
    });
    mockStore.auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: action.actor || 'Arvind Bhat',
      role: 'admin',
      action: `Claim Action: ${action.status}`,
      resource: claim.claimNumber,
      outcome: 'Success',
      ipAddress: '10.24.12.8',
    });
    persistMockStore();
    return { ...claim };
  },
};
