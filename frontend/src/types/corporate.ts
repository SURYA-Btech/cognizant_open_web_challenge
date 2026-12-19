export interface CorporateAccount {
  id: string;
  companyName: string;
  industry: string;
  policyNumber: string;
  planName: string;
  enrolledEmployees: number;
  totalDependents: number;
  sumInsuredPerFamily: number;
  totalGroupSumInsured: number;
  annualPremium: number;
  renewalDate: string;
  status: 'Active' | 'Expiring Soon' | 'Under Review';
  accountManager: string;
  hrContactName: string;
  hrContactEmail: string;
}

export interface CorporateEmployee {
  id: string;
  employeeCode: string;
  name: string;
  department: string;
  designation: string;
  email: string;
  joinDate: string;
  enrollmentStatus: 'Enrolled' | 'Pending Addition' | 'Removal Requested';
  dependentsCount: number;
  coverageLimit: number;
  cardStatus: 'Active' | 'Processing';
}

export interface EnrollmentChangeRequest {
  id: string;
  type: 'Addition' | 'Removal' | 'Dependent Update';
  employeeCode: string;
  employeeName: string;
  department: string;
  requestedDate: string;
  effectiveDate: string;
  status: 'Submitted' | 'Under Review' | 'Completed';
  notes?: string;
}
