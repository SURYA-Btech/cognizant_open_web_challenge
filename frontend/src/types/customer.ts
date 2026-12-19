export interface FamilyMember {
  id: string;
  name: string;
  relation: 'Self' | 'Spouse' | 'Son' | 'Daughter' | 'Father' | 'Mother';
  dob: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  dob: string;
  city: string;
  state: string;
  address: string;
  kycStatus: 'Verified' | 'Pending' | 'Action Required';
  joinedDate: string;
  activePoliciesCount: number;
  familyMembers: FamilyMember[];
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: 'Policy' | 'Claim' | 'Billing' | 'Hospital Network' | 'Complaint' | 'Technical';
  priority: 'Low' | 'Medium' | 'High';
  status: 'Open' | 'In Progress' | 'Escalated' | 'Resolved';
  createdAt: string;
  updatedAt: string;
  description: string;
}

export interface NotificationItem {
  id: string;
  role: 'customer' | 'hospital' | 'admin' | 'corporate' | 'all';
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  createdAt: string;
  read: boolean;
  link?: string;
}
