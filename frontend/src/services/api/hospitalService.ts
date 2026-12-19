import type { Hospital, PreAuthorization, PreAuthStatus } from '@/types/hospital';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { mockStore, persistMockStore } from '../mocks/mockApi';

export const hospitalService = {
  async getHospitals(): Promise<Hospital[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Hospital[]>('/hospitals');
      return data;
    }
    await delay(260);
    return [...mockStore.hospitals];
  },

  async updateNetworkStatus(
    hospitalId: string,
    networkStatus: Hospital['networkStatus'],
    agreementStatus: Hospital['agreementStatus'],
  ): Promise<Hospital> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.patch<Hospital>(`/hospitals/${hospitalId}`, {
        networkStatus,
        agreementStatus,
      });
      return data;
    }
    await delay(400);
    const hospital = mockStore.hospitals.find((h) => h.id === hospitalId);
    if (!hospital) throw new Error('Hospital not found');
    hospital.networkStatus = networkStatus;
    hospital.agreementStatus = agreementStatus;
    hospital.cashlessAvailable = networkStatus === 'In-Network' || networkStatus === 'Preferred';
    persistMockStore();
    return { ...hospital };
  },
};

export const authorizationService = {
  async getPreAuthorizations(hospitalId?: string): Promise<PreAuthorization[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<PreAuthorization[]>('/pre-authorizations', {
        params: hospitalId ? { hospitalId } : undefined,
      });
      return data;
    }
    await delay(280);
    return hospitalId
      ? mockStore.preAuths.filter((p) => p.hospitalId === hospitalId)
      : [...mockStore.preAuths];
  },

  async createPreAuth(
    payload: Omit<PreAuthorization, 'id' | 'referenceNumber' | 'lastUpdated' | 'timeline'>,
  ): Promise<PreAuthorization> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<PreAuthorization>('/pre-authorizations', payload);
      return data;
    }
    await delay(550);
    const today = new Date().toISOString().slice(0, 10);
    const item: PreAuthorization = {
      id: `PA-${mockStore.preAuths.length + 1}`,
      referenceNumber: `AUTH-2026-${8805 + mockStore.preAuths.length}`,
      lastUpdated: new Date().toISOString(),
      timeline: [
        { step: payload.status === 'Draft' ? 'Saved as Draft' : 'Submitted', status: 'completed', date: today },
        { step: 'Under Review', status: payload.status === 'Draft' ? 'pending' : 'current' },
        { step: 'Decision', status: 'pending' },
      ],
      ...payload,
    };
    mockStore.preAuths.unshift(item);
    persistMockStore();
    return item;
  },

  async updatePreAuthStatus(id: string, status: PreAuthStatus, authorizedAmount?: number, note?: string): Promise<PreAuthorization> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.patch<PreAuthorization>(`/pre-authorizations/${id}`, {
        status,
        authorizedAmount,
        note,
      });
      return data;
    }
    await delay(400);
    const pa = mockStore.preAuths.find((p) => p.id === id);
    if (!pa) throw new Error('Pre-authorization not found');
    pa.status = status;
    if (authorizedAmount !== undefined) pa.authorizedAmount = authorizedAmount;
    pa.lastUpdated = new Date().toISOString();
    pa.timeline.push({ step: status, status: status === 'Not Authorized' ? 'warning' : 'completed', date: new Date().toISOString().slice(0, 10) });
    persistMockStore();
    return { ...pa };
  },
};
