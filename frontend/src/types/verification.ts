export type VerificationOutcome =
  | 'Verified'
  | 'Active'
  | 'Expired'
  | 'Under Review'
  | 'Additional Information Required'
  | 'Out of Network';

export interface PatientVerificationInput {
  patientId: string;
  patientName: string;
  policyNumber: string;
  dob: string;
  insuranceCompany: string;
  treatmentCategory: string;
  admissionType: 'Cashless' | 'Planned' | 'Emergency' | 'Day Care';
  hospitalId: string;
}

export interface VerificationResult {
  id: string;
  verificationReference: string;
  patientId: string;
  patientName: string;
  policyNumber: string;
  insuranceCompany: string;
  treatmentCategory: string;
  admissionType: string;
  policyStatus: 'Active' | 'Expired' | 'Not Found' | 'Pending Renewal';
  policyValidity: string;
  sumInsured: number;
  availableCoverage: number;
  networkStatus: 'In-Network' | 'Preferred' | 'Out of Network';
  coverageEligibility: 'Eligible' | 'Conditional' | 'Additional Info Required' | 'Ineligible';
  verificationStatus: VerificationOutcome;
  applicableWaitingPeriods: string[];
  relevantExclusions: string[];
  additionalRequirements: string[];
  checkedAt: string;
  note: string;
  batchId?: string;
}

export interface BulkVerificationBatch {
  requestId: string;
  insuranceCompany: string;
  hospitalId: string;
  hospitalName: string;
  submittedAt: string;
  status: 'Processing' | 'Completed' | 'Partial Failure';
  totalRecords: number;
  verifiedCount: number;
  additionalInfoCount: number;
  ineligibleCount: number;
  failedCount: number;
  agentSteps: Array<{
    step: string;
    status: 'completed' | 'current' | 'pending';
    timestamp?: string;
    detail?: string;
  }>;
  results: VerificationResult[];
}
