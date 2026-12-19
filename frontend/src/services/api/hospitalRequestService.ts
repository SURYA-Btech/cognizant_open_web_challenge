import type {
  FraudAlert,
  HospitalRequest,
  HospitalRequestStatus,
  HospitalRequestType,
} from '@/types/request';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { generateNextId, mockStore, persistMockStore } from '../mocks/mockApi';
import { buildVerificationEvents } from '../mocks/mockAgentEvents';

export interface CreateHospitalRequestInput {
  patientId: string;
  patientName: string;
  policyNumber: string;
  hospitalId?: string;
  hospitalName?: string;
  insuranceCompany?: string;
  requestType: HospitalRequestType;
  treatmentDescription: string;
  estimatedCost?: number;
  billNumber?: string;
  verificationReference?: string;
  supportingDocuments?: string[];
}

export interface ReviewHospitalRequestInput {
  requestStatus: HospitalRequestStatus;
  reviewRemarks: string;
  approvedAmount?: number;
  requestedDocuments?: string[];
  reviewedBy?: string;
}

/**
 * Shared cross-organization request bridge between:
 *   System A (NovaCare Hospital): POST /api/hospital/requests, GET /api/hospital/requests
 *   System B (MediSure AI Insurance): GET /api/insurance/hospital-requests, PATCH /api/insurance/hospital-requests/:id/review
 */
export const hospitalRequestService = {
  async getHospitalRequests(hospitalId?: string): Promise<HospitalRequest[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<HospitalRequest[]>('/hospital/requests', {
        params: hospitalId ? { hospitalId } : undefined,
      });
      return data;
    }
    await delay(220);
    return hospitalId
      ? mockStore.hospitalRequests.filter((r) => r.hospitalId === hospitalId)
      : [...mockStore.hospitalRequests];
  },

  async getInsuranceHospitalRequests(): Promise<HospitalRequest[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<HospitalRequest[]>('/insurance/hospital-requests');
      return data;
    }
    await delay(220);
    return [...mockStore.hospitalRequests];
  },

  async getRequestById(requestId: string): Promise<HospitalRequest> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<HospitalRequest>(`/hospital/requests/${requestId}`);
      return data;
    }
    await delay(180);
    const found = mockStore.hospitalRequests.find(
      (r) => r.id === requestId || r.requestId.toUpperCase() === requestId.toUpperCase(),
    );
    if (!found) throw new Error(`Hospital request ${requestId} not found.`);
    return { ...found };
  },

  async submitHospitalRequest(input: CreateHospitalRequestInput): Promise<HospitalRequest> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<HospitalRequest>('/hospital/requests', input);
      return data;
    }
    await delay(480);

    const requestId = generateNextId(
      'REQ',
      mockStore.hospitalRequests.map((r) => r.requestId),
      1001,
    );
    const policy = mockStore.policies.find(
      (p) => p.policyNumber.toUpperCase() === input.policyNumber.trim().toUpperCase(),
    );
    const remaining = policy?.remainingCoverage ?? 0;
    const estCost = input.estimatedCost ?? 0;
    const now = new Date().toISOString();

    // Routine policy checks auto-process; high-value or edge cases flag for human review
    const isRoutineVerification =
      input.requestType === 'Policy Verification' && policy && policy.status === 'Active';
    const exceedsCover = Boolean(policy && estCost > remaining && estCost > 0);
    const isHighValue = estCost >= 150000;
    const requiresManualReview = !isRoutineVerification && (exceedsCover || isHighValue || input.requestType === 'Pre-Authorization' || input.requestType === 'Cashless Eligibility' || input.requestType === 'Claim Submission');

    const fraudFlags: string[] = [];
    let fraudRiskScore = 12;
    if (exceedsCover) {
      fraudFlags.push(`Estimated cost exceeds remaining coverage (₹${remaining.toLocaleString('en-IN')})`);
      fraudRiskScore += 42;
    }
    if (isHighValue) {
      fraudFlags.push('High-value admission requires secondary tariff review');
      fraudRiskScore += 20;
    }
    if (!policy) {
      fraudFlags.push('Policy number not matched in demo registry');
      fraudRiskScore += 30;
    }

    const requestStatus: HospitalRequestStatus = isRoutineVerification
      ? 'Completed'
      : !policy || policy.status === 'Expired'
        ? 'Manual Review Required'
        : exceedsCover
          ? 'Manual Review Required'
          : input.requestType === 'Claim Submission' || input.requestType === 'Pre-Authorization' || input.requestType === 'Cashless Eligibility'
            ? 'Submitted'
            : 'Under Review';

    const agentStatus =
      isRoutineVerification
        ? 'Completed'
        : requiresManualReview
          ? 'Manual Review Required'
          : 'Processing';

    const agentSummary = isRoutineVerification
      ? `Routine verification auto-completed. Policy ${policy.policyNumber} is Active with ₹${remaining.toLocaleString('en-IN')} remaining coverage.`
      : exceedsCover
        ? `Flagged for manual review: estimated amount exceeds remaining cover of ₹${remaining.toLocaleString('en-IN')}.`
        : `${input.requestType} received by Insurance AI Agent and queued in Hospital Requests for review.`;

    const newReq: HospitalRequest = {
      id: `HREQ-${Date.now().toString().slice(-6)}`,
      requestId,
      hospitalId: input.hospitalId ?? 'HOSP-01',
      hospitalName: input.hospitalName ?? 'NovaCare Hospital',
      patientId: input.patientId,
      patientName: input.patientName,
      policyNumber: input.policyNumber,
      insuranceCompany: input.insuranceCompany ?? 'MediSure AI',
      requestType: input.requestType,
      treatmentDescription: input.treatmentDescription,
      estimatedCost: input.estimatedCost,
      billNumber: input.billNumber,
      verificationReference: input.verificationReference ?? `VRF-${requestId}`,
      supportingDocuments: input.supportingDocuments?.length
        ? input.supportingDocuments
        : ['Hospital_Submission_Packet.pdf'],
      submittedAt: now,
      updatedAt: now,
      agentStatus,
      requestStatus,
      autoProcessed: Boolean(isRoutineVerification),
      requiresManualReview,
      fraudRiskScore: Math.min(95, fraudRiskScore),
      fraudFlags: fraudFlags.length > 0 ? fraudFlags : undefined,
      agentSummary,
      events: buildVerificationEvents(
        requestId,
        isRoutineVerification ? 'Completed' : 'Manual Review Required',
        agentSummary,
      ),
    };

    mockStore.hospitalRequests.unshift(newReq);

    // Sync linked bill status
    if (input.billNumber) {
      const bill = mockStore.bills.find((b) => b.billNumber === input.billNumber);
      if (bill) {
        bill.linkedRequestId = requestId;
        if (input.requestType === 'Claim Submission') {
          bill.claimStatus = 'Claim Submitted';
          bill.isDraft = false;
        } else if (input.requestType === 'Bill Verification') {
          bill.claimStatus = 'Pending Verification';
          bill.isDraft = false;
        }
      }
    }

    // Create fraud alert if score >= 50
    if (fraudRiskScore >= 50) {
      mockStore.fraudAlerts.unshift({
        id: `FA-${Date.now().toString().slice(-5)}`,
        alertId: `FRD-2026-${105 + mockStore.fraudAlerts.length}`,
        requestId,
        hospitalName: newReq.hospitalName,
        patientId: newReq.patientId,
        patientName: newReq.patientName,
        policyNumber: newReq.policyNumber,
        riskScore: Math.min(95, fraudRiskScore),
        severity: fraudRiskScore >= 70 ? 'High' : 'Medium',
        reasons: fraudFlags,
        flaggedAmount: estCost,
        detectedAt: now,
        status: 'Open',
        assignedAnalyst: 'Unassigned',
      });
    }

    // Push notifications for both workspaces
    mockStore.notifications.unshift(
      {
        id: `NOTIF-ADM-${Date.now()}`,
        role: 'admin',
        title: `New ${input.requestType}`,
        message: `${newReq.hospitalName} submitted ${requestId} for ${newReq.patientName} (${newReq.policyNumber}).`,
        type: requiresManualReview ? 'warning' : 'info',
        createdAt: now,
        read: false,
        link: '/admin/hospital-requests',
      },
      {
        id: `NOTIF-HOSP-${Date.now() + 1}`,
        role: 'hospital',
        title: `${input.requestType} Sent`,
        message: `Reference ${requestId} delivered to MediSure AI Insurance Agent (Demo Mode).`,
        type: 'success',
        createdAt: now,
        read: false,
        link: '/hospital/pre-authorization',
      },
    );

    mockStore.agentLogs.unshift({
      id: `LOG-${Date.now()}`,
      traceId: requestId,
      timestamp: now,
      sourceAgent: 'Hospital AI Agent',
      targetAgent: 'Insurance AI Agent',
      requestType: input.requestType,
      portal: 'hospital',
      durationMs: 620,
      toolStatus: isRoutineVerification ? 'Success' : 'Awaiting Human Approval',
      summary: `${requestId}: ${agentSummary}`,
    });

    persistMockStore();
    return { ...newReq };
  },

  async reviewHospitalRequest(
    requestId: string,
    review: ReviewHospitalRequestInput,
  ): Promise<HospitalRequest> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.patch<HospitalRequest>(
        `/insurance/hospital-requests/${requestId}/review`,
        review,
      );
      return data;
    }
    await delay(420);

    const req = mockStore.hospitalRequests.find(
      (r) => r.id === requestId || r.requestId.toUpperCase() === requestId.toUpperCase(),
    );
    if (!req) throw new Error(`Hospital request ${requestId} not found.`);

    const now = new Date().toISOString();
    req.requestStatus = review.requestStatus;
    req.reviewRemarks = review.reviewRemarks;
    req.reviewedBy = review.reviewedBy ?? 'Arvind Bhat';
    req.reviewedAt = now;
    req.updatedAt = now;
    req.requiresManualReview =
      review.requestStatus === 'Manual Review Required' ||
      review.requestStatus === 'Under Review';
    req.agentStatus =
      review.requestStatus === 'Approved' || review.requestStatus === 'Completed'
        ? 'Completed'
        : review.requestStatus === 'Rejected'
          ? 'Failed'
          : 'Manual Review Required';
    if (review.approvedAmount !== undefined) {
      req.approvedAmount = review.approvedAmount;
    }
    if (review.requestedDocuments?.length) {
      req.requestedDocuments = review.requestedDocuments;
    }

    req.events.push({
      id: `EVT-${req.requestId}-${req.events.length + 1}`,
      requestId: req.requestId,
      sendingAgent: `Insurance Reviewer (${req.reviewedBy})`,
      receivingAgent: 'Hospital AI Agent',
      taskType: 'Review Decision',
      action: `Status updated to ${review.requestStatus}`,
      status: review.requestStatus === 'Rejected' ? 'Failed' : 'Completed',
      timestamp: now,
      durationMs: 110,
      summary: review.reviewRemarks,
      isSimulated: true,
    });

    // Propagate status back to linked Hospital Bill and Patient
    if (req.billNumber) {
      const bill = mockStore.bills.find((b) => b.billNumber === req.billNumber);
      if (bill) {
        if (review.requestStatus === 'Approved') {
          bill.claimStatus = 'Approved';
          bill.approvedInsuranceCoverage = review.approvedAmount ?? bill.estimatedInsuranceCoverage;
        } else if (review.requestStatus === 'Rejected') {
          bill.claimStatus = 'Rejected';
        } else if (review.requestStatus === 'Under Review') {
          bill.claimStatus = 'Under Review';
        }
      }
    }

    const patient = mockStore.patients.find((p) => p.id === req.patientId);
    if (patient && review.requestStatus === 'Approved') {
      patient.verificationStatus = 'Verified';
      patient.cashlessEligible = true;
    }

    // Notify hospital workspace of updated status
    mockStore.notifications.unshift({
      id: `NOTIF-REV-${Date.now()}`,
      role: 'hospital',
      title: `Request ${req.requestId}: ${review.requestStatus}`,
      message: `${req.patientName} (${req.policyNumber}) — ${review.reviewRemarks}`,
      type:
        review.requestStatus === 'Approved'
          ? 'success'
          : review.requestStatus === 'Rejected'
            ? 'error'
            : 'warning',
      createdAt: now,
      read: false,
      link: '/hospital/pre-authorization',
    });

    mockStore.auditLogs.unshift({
      id: `AUD-${Date.now()}`,
      timestamp: now,
      actor: req.reviewedBy,
      role: 'admin',
      action: `Hospital Request Review: ${review.requestStatus}`,
      resource: req.requestId,
      outcome: review.requestStatus === 'Rejected' ? 'Denied' : 'Success',
      ipAddress: '10.24.12.8',
    });

    persistMockStore();
    return { ...req };
  },

  async getFraudAlerts(): Promise<FraudAlert[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<FraudAlert[]>('/insurance/fraud-alerts');
      return data;
    }
    await delay(220);
    return [...mockStore.fraudAlerts];
  },

  async updateFraudAlert(
    alertId: string,
    status: FraudAlert['status'],
    remarks?: string,
  ): Promise<FraudAlert> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.patch<FraudAlert>(`/insurance/fraud-alerts/${alertId}`, {
        status,
        remarks,
      });
      return data;
    }
    await delay(300);
    const alert = mockStore.fraudAlerts.find((a) => a.id === alertId || a.alertId === alertId);
    if (!alert) throw new Error(`Fraud alert ${alertId} not found.`);
    alert.status = status;
    if (remarks) alert.remarks = remarks;
    alert.assignedAnalyst = 'Arvind Bhat';
    persistMockStore();
    return { ...alert };
  },
};
