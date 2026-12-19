export type HospitalRequestType =
  | 'Policy Verification'
  | 'Cashless Eligibility'
  | 'Bill Verification'
  | 'Pre-Authorization'
  | 'Claim Submission'
  | 'Claim Status Enquiry';

export type HospitalRequestStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Verification in Progress'
  | 'Manual Review Required'
  | 'Approved'
  | 'Rejected'
  | 'Additional Documents Required'
  | 'Completed';

export type AgentProcessingStatus =
  | 'Pending'
  | 'Processing'
  | 'Completed'
  | 'Failed'
  | 'Manual Review Required'
  | 'Retry Required';

export interface AgentEvent {
  id: string;
  requestId: string;
  sendingAgent: string;
  receivingAgent: string;
  taskType: string;
  action: string;
  status: AgentProcessingStatus;
  timestamp: string;
  durationMs?: number;
  summary: string;
  isSimulated?: boolean;
}

export interface HospitalRequest {
  id: string;
  requestId: string; // e.g., REQ1001
  hospitalId: string;
  hospitalName: string;
  patientId: string;
  patientName: string;
  policyNumber: string;
  insuranceCompany: string;
  requestType: HospitalRequestType;
  treatmentDescription: string;
  estimatedCost?: number;
  approvedAmount?: number;
  billNumber?: string;
  verificationReference?: string;
  supportingDocuments: string[];
  submittedAt: string;
  updatedAt: string;
  agentStatus: AgentProcessingStatus;
  requestStatus: HospitalRequestStatus;
  autoProcessed: boolean;
  requiresManualReview: boolean;
  fraudRiskScore?: number; // 0-100 illustrative score
  fraudFlags?: string[];
  agentSummary?: string;
  reviewRemarks?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  requestedDocuments?: string[];
  events: AgentEvent[];
}

export interface FraudAlert {
  id: string;
  alertId: string;
  claimNumber?: string;
  requestId: string;
  hospitalName: string;
  patientId: string;
  patientName: string;
  policyNumber: string;
  riskScore: number; // 0-100
  severity: 'High' | 'Medium' | 'Low';
  reasons: string[];
  flaggedAmount: number;
  detectedAt: string;
  status: 'Open' | 'Under Investigation' | 'Cleared' | 'Confirmed Risk';
  assignedAnalyst: string;
  remarks?: string;
}

export interface APIErrorShape {
  code: string;
  message: string;
  details?: string;
  status?: number;
  requestId?: string;
  retryable?: boolean;
}
