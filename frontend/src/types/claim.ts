export type ClaimCategory = 'Cashless' | 'Reimbursement' | 'Accident';

export type ClaimStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Additional Information Required'
  | 'Assessment Completed'
  | 'Approved'
  | 'Partially Approved'
  | 'Rejected'
  | 'Settlement Completed';

export interface ClaimTimelineEvent {
  step: string;
  status: 'completed' | 'current' | 'pending' | 'warning' | 'rejected';
  date?: string;
  note?: string;
}

export interface Claim {
  id: string;
  claimNumber: string;
  policyNumber: string;
  customerId: string;
  customerName: string;
  hospitalId: string;
  hospitalName: string;
  claimType: ClaimCategory;
  treatmentCategory: string;
  claimAmount: number;
  approvedAmount?: number;
  deductions?: number;
  outstandingAmount?: number;
  admissionDate: string;
  dischargeDate?: string;
  submittedDate: string;
  status: ClaimStatus;
  documents: string[];
  assignedTeam: string;
  remarks?: string;
  accidentDetails?: {
    incidentDate: string;
    incidentType: string;
    firAttached: boolean;
  };
  timeline: ClaimTimelineEvent[];
}

export interface SubmitClaimRequest {
  policyNumber: string;
  hospitalId: string;
  claimType: ClaimCategory;
  treatmentCategory: string;
  claimAmount: number;
  admissionDate: string;
  dischargeDate?: string;
  documents: string[];
  notes?: string;
  accidentDetails?: {
    incidentDate: string;
    incidentType: string;
    firAttached: boolean;
  };
}
