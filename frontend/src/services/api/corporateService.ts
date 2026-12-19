import type {
  CorporateAccount,
  CorporateEmployee,
  EnrollmentChangeRequest,
} from '@/types/corporate';
import type { NotificationItem } from '@/types/customer';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { mockStore } from '../mocks/mockApi';
import { ADMIN_ANALYTICS } from '../mocks/mockData';

export const corporateService = {
  async getAccounts(): Promise<CorporateAccount[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<CorporateAccount[]>('/corporate/accounts');
      return data;
    }
    await delay(260);
    return [...mockStore.corporateAccounts];
  },

  async getEmployees(): Promise<CorporateEmployee[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<CorporateEmployee[]>('/corporate/employees');
      return data;
    }
    await delay(260);
    return [...mockStore.corporateEmployees];
  },

  async getChangeRequests(): Promise<EnrollmentChangeRequest[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<EnrollmentChangeRequest[]>('/corporate/requests');
      return data;
    }
    await delay(220);
    return [...mockStore.enrollmentRequests];
  },

  async submitChangeRequest(
    payload: Omit<EnrollmentChangeRequest, 'id' | 'requestedDate' | 'status'>,
  ): Promise<EnrollmentChangeRequest> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<EnrollmentChangeRequest>('/corporate/requests', payload);
      return data;
    }
    await delay(450);
    const req: EnrollmentChangeRequest = {
      id: `REQ-C-${104 + mockStore.enrollmentRequests.length}`,
      requestedDate: new Date().toISOString().slice(0, 10),
      status: 'Submitted',
      ...payload,
    };
    mockStore.enrollmentRequests.unshift(req);
    if (payload.type === 'Addition') {
      mockStore.corporateEmployees.unshift({
        id: `CE-${mockStore.corporateEmployees.length + 1}`,
        employeeCode: payload.employeeCode,
        name: payload.employeeName,
        department: payload.department,
        designation: 'Team Member',
        email: `${payload.employeeCode.toLowerCase()}@vertexindia.example`,
        joinDate: payload.effectiveDate,
        enrollmentStatus: 'Pending Addition',
        dependentsCount: 0,
        coverageLimit: 500000,
        cardStatus: 'Processing',
      });
    }
    return req;
  },
};

export const adminService = {
  async getAnalytics() {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get('/admin/analytics');
      return data;
    }
    await delay(300);
    return ADMIN_ANALYTICS;
  },
};

export const notificationService = {
  async getNotifications(role: string): Promise<NotificationItem[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<NotificationItem[]>('/notifications', { params: { role } });
      return data;
    }
    await delay(200);
    return mockStore.notifications.filter((n) => n.role === role || n.role === 'all');
  },

  async markAllRead(role: string): Promise<void> {
    if (!API_CONFIG.useMocks) {
      await apiClient.post('/notifications/mark-read', { role });
      return;
    }
    mockStore.notifications.forEach((n) => {
      if (n.role === role || n.role === 'all') n.read = true;
    });
  },
};

export const reportService = {
  getClaimsSummaryRows() {
    return mockStore.claims.map((c) => ({
      ClaimNumber: c.claimNumber,
      PolicyNumber: c.policyNumber,
      Customer: c.customerName,
      Hospital: c.hospitalName,
      Type: c.claimType,
      Treatment: c.treatmentCategory,
      ClaimAmountINR: c.claimAmount,
      ApprovedAmountINR: c.approvedAmount ?? 0,
      Status: c.status,
      SubmittedDate: c.submittedDate,
    }));
  },

  getPolicySummaryRows() {
    return mockStore.policies.map((p) => ({
      PolicyNumber: p.policyNumber,
      Holder: p.holderName,
      Plan: p.planName,
      Category: p.category,
      SumInsuredINR: p.sumInsured,
      RemainingINR: p.remainingCoverage,
      AnnualPremiumINR: p.annualPremium,
      Status: p.status,
      ExpiryDate: p.expiryDate,
    }));
  },

  getHospitalNetworkRows() {
    return mockStore.hospitals.map((h) => ({
      HospitalID: h.id,
      Name: h.name,
      City: h.city,
      Category: h.networkCategory,
      NetworkStatus: h.networkStatus,
      Cashless: h.cashlessAvailable ? 'Yes' : 'No',
      AgreementStatus: h.agreementStatus,
      AgreementEnd: h.agreementEndDate,
      ClaimsCount: h.claimsCount,
    }));
  },
};
