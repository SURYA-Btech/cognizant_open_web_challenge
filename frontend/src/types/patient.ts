export type PatientAdmissionStatus =
  | 'Admitted'
  | 'Discharged'
  | 'Outpatient'
  | 'Emergency';

export type PatientVerificationState =
  | 'Not Verified'
  | 'Verified'
  | 'Pending'
  | 'Expired'
  | 'Policy Not Found'
  | 'Manual Review Required'
  | 'Failed';

export interface MedicalDocumentRef {
  id: string;
  patientId: string;
  name: string;
  category:
    | 'Admission Note'
    | 'Discharge Summary'
    | 'Lab Report'
    | 'Hospital Bill'
    | 'Insurance Card'
    | 'Photo ID'
    | 'Pre-Auth Form'
    | 'Diagnostic Scan';
  uploadedDate: string;
  uploadedBy: string;
  size: string;
  billNumber?: string;
}

export interface HospitalPatient {
  id: string; // e.g., PAT1001
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  phone: string;
  ward: string;
  bedNumber: string;
  admissionDate: string;
  admissionStatus: PatientAdmissionStatus;
  treatment: string;
  treatmentCategory: string;
  assignedDoctor: string;
  hospitalId: string;
  hospitalName: string;
  insuranceCompany: string;
  policyNumber: string;
  policyStatus: 'Active' | 'Expiring Soon' | 'Pending Renewal' | 'Expired' | 'Not Found';
  verificationStatus: PatientVerificationState;
  lastVerifiedAt?: string;
  lastVerificationRef?: string;
  totalCoverage: number;
  usedCoverage: number;
  remainingCoverage: number;
  cashlessEligible: boolean;
  notes?: string;
}
