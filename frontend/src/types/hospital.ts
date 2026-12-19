export interface Hospital {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  email: string;
  specialities: string[];
  networkStatus: 'In-Network' | 'Preferred' | 'Out of Network' | 'Under Review';
  cashlessAvailable: boolean;
  applicablePlanCategories: string[];
  agreementStartDate: string;
  agreementEndDate: string;
  agreementStatus: 'Active' | 'Expiring Soon' | 'Pending Renewal' | 'Suspended';
  networkCategory: 'Tier 1' | 'Tier 2' | 'Specialty Centre';
  totalBeds: number;
  claimsCount: number;
}

export type PreAuthStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Additional Information Required'
  | 'Authorized'
  | 'Partially Authorized'
  | 'Not Authorized';

export interface PreAuthorization {
  id: string;
  referenceNumber: string;
  patientReference: string;
  patientName: string;
  policyNumber: string;
  hospitalId: string;
  hospitalName: string;
  admissionDate: string;
  treatmentCategory: string;
  estimatedCost: number;
  authorizedAmount?: number;
  status: PreAuthStatus;
  conditions?: string[];
  documents: string[];
  notes?: string;
  lastUpdated: string;
  timeline: Array<{ step: string; status: 'completed' | 'current' | 'pending' | 'warning'; date?: string }>;
}
