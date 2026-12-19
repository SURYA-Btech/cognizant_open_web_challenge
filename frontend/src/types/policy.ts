export type PlanCategory =
  | 'Individual Health Insurance'
  | 'Family Floater Insurance'
  | 'Senior Citizen Health Insurance'
  | 'Personal Accident Insurance'
  | 'Corporate Group Insurance';

export type PolicyStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Pending Renewal' | 'Lapsed';

export interface InsurancePlan {
  id: string;
  name: string;
  category: PlanCategory;
  tagline: string;
  coverageOptions: number[];
  defaultCoverage: number;
  eligibleMembers: string;
  startingPremiumAnnual: number;
  waitingPeriod: string;
  keyBenefits: string[];
  exclusions: string[];
  addons: Array<{
    id: string;
    name: string;
    annualPrice: number;
    description: string;
  }>;
  roomRentLimit: string;
  copay: string;
  networkHospitalsCount: number;
  isFeatured?: boolean;
}

export interface PolicyDocument {
  id: string;
  name: string;
  type: 'Policy Schedule' | 'Health Card' | 'Terms & Conditions' | 'Renewal Notice' | 'Endorsement';
  uploadedDate: string;
  size: string;
}

export interface Policy {
  id: string;
  policyNumber: string;
  customerId: string;
  holderName: string;
  planId: string;
  planName: string;
  category: PlanCategory;
  status: PolicyStatus;
  sumInsured: number;
  usedCoverage: number;
  remainingCoverage: number;
  annualPremium: number;
  startDate: string;
  expiryDate: string;
  coveredMembers: string[];
  benefits: string[];
  exclusions: string[];
  waitingPeriods: Array<{ condition: string; period: string; status: 'Served' | 'In Progress' }>;
  documents: PolicyDocument[];
  addons: string[];
  accidentCoverage?: {
    accidentalHospitalization: number;
    permanentTotalDisability: number;
    permanentPartialDisability: string;
    accidentalDeathBenefit: number;
  };
}

export interface PremiumQuoteRequest {
  customerAge: number;
  city: string;
  coverType: 'individual' | 'family';
  memberCount: number;
  memberAges: number[];
  coverageAmount: number;
  planId: string;
  addonIds: string[];
}

export interface PremiumQuoteResponse {
  quoteReference: string;
  planName: string;
  basePremium: number;
  ageLoading: number;
  addonPremium: number;
  discount: number;
  taxAmount: number;
  taxRatePercent: number;
  totalEstimatedPremium: number;
  generatedAt: string;
  disclaimer: string;
}

export interface PolicyApplication {
  id: string;
  referenceNumber: string;
  applicantName: string;
  email: string;
  phone: string;
  dob: string;
  city: string;
  planId: string;
  planName: string;
  coverageAmount: number;
  addonIds: string[];
  familyMembers: Array<{ name: string; relation: string; age: number }>;
  documents: string[];
  status: 'Submitted' | 'Under Review' | 'Additional Info Required' | 'Approved' | 'Draft';
  submittedDate: string;
  estimatedPremium: number;
}
