import type { InsurancePlan, Policy, PolicyApplication } from '@/types/policy';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { mockStore } from '../mocks/mockApi';

export const planService = {
  async getPlans(): Promise<InsurancePlan[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<InsurancePlan[]>('/plans');
      return data;
    }
    await delay(260);
    return [...mockStore.plans];
  },

  async getPlanById(planId: string): Promise<InsurancePlan | undefined> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<InsurancePlan>(`/plans/${planId}`);
      return data;
    }
    await delay(200);
    return mockStore.plans.find((p) => p.id === planId);
  },
};

export const policyService = {
  async getPolicies(customerId?: string): Promise<Policy[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Policy[]>('/policies', {
        params: customerId ? { customerId } : undefined,
      });
      return data;
    }
    await delay(300);
    return customerId
      ? mockStore.policies.filter((p) => p.customerId === customerId)
      : [...mockStore.policies];
  },

  async getPolicyById(policyNumberOrId: string): Promise<Policy> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Policy>(`/policies/${policyNumberOrId}`);
      return data;
    }
    await delay(250);
    const found = mockStore.policies.find(
      (p) => p.policyNumber === policyNumberOrId || p.id === policyNumberOrId,
    );
    if (!found) throw new Error(`Policy ${policyNumberOrId} not found.`);
    return found;
  },

  async requestRenewal(policyNumber: string): Promise<Policy> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<Policy>(`/policies/${policyNumber}/renew`);
      return data;
    }
    await delay(450);
    const policy = mockStore.policies.find((p) => p.policyNumber === policyNumber);
    if (!policy) throw new Error('Policy not found');
    policy.status = 'Pending Renewal';
    mockStore.notifications.unshift({
      id: `NOTIF-${Date.now()}`,
      role: 'customer',
      title: 'Renewal Request Submitted',
      message: `Renewal request received for policy ${policy.policyNumber}.`,
      type: 'success',
      createdAt: new Date().toISOString(),
      read: false,
      link: '/customer/policies',
    });
    return { ...policy };
  },

  async getApplications(): Promise<PolicyApplication[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<PolicyApplication[]>('/applications');
      return data;
    }
    await delay(260);
    return [...mockStore.applications];
  },

  async submitApplication(
    payload: Omit<PolicyApplication, 'id' | 'referenceNumber' | 'status' | 'submittedDate'>,
  ): Promise<PolicyApplication> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<PolicyApplication>('/applications', payload);
      return data;
    }
    await delay(650);
    const ref = `MS-APP-2026-${704 + mockStore.applications.length}`;
    const app: PolicyApplication = {
      id: `APP-${mockStore.applications.length + 1}`,
      referenceNumber: ref,
      status: 'Submitted',
      submittedDate: new Date().toISOString().slice(0, 10),
      ...payload,
    };
    mockStore.applications.unshift(app);
    return app;
  },
};
