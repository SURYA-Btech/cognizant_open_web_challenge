export type BillLineCategory = 'Treatment' | 'Room' | 'Medicine' | 'Laboratory' | 'Consultation' | 'Procedure' | 'Other';

export interface BillLineItem {
  id: string;
  category: BillLineCategory;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export type BillClaimStatus =
  | 'Draft'
  | 'Pending Verification'
  | 'Verified'
  | 'Claim Submitted'
  | 'Under Review'
  | 'Approved'
  | 'Partially Approved'
  | 'Rejected'
  | 'Settled';

export interface HospitalBill {
  id: string;
  billNumber: string; // e.g., BILL1001
  patientId: string;
  patientName: string;
  policyNumber: string;
  insuranceCompany: string;
  hospitalId: string;
  hospitalName: string;
  treatmentDescription: string;
  admissionDate: string;
  billDate: string;
  lineItems: BillLineItem[];
  totalAmount: number;
  /** Estimate calculated before insurer confirmation. Not final approval. */
  estimatedInsuranceCoverage: number;
  /** Estimate of patient responsibility prior to insurer confirmation. */
  estimatedPatientPayable: number;
  /** Populated ONLY after insurance company approval. */
  approvedInsuranceCoverage?: number;
  claimStatus: BillClaimStatus;
  linkedClaimNumber?: string;
  linkedRequestId?: string;
  documents: string[];
  notes?: string;
  isDraft: boolean;
}
