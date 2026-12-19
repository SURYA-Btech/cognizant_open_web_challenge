import type { HospitalBill } from '@/types/bill';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { generateNextId, mockStore, persistMockStore } from '../mocks/mockApi';

/**
 * Proposed backend contracts (pending backend team implementation):
 *   GET   /api/hospital/bills
 *   GET   /api/hospital/bills/:id
 *   POST  /api/hospital/bills
 *   PATCH /api/hospital/bills/:id
 */
export const billingService = {
  async getBills(patientId?: string): Promise<HospitalBill[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<HospitalBill[]>('/hospital/bills', {
        params: patientId ? { patientId } : undefined,
      });
      return data;
    }
    await delay(220);
    return patientId
      ? mockStore.bills.filter((b) => b.patientId === patientId)
      : [...mockStore.bills];
  },

  async getBillById(billIdOrNumber: string): Promise<HospitalBill> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<HospitalBill>(`/hospital/bills/${billIdOrNumber}`);
      return data;
    }
    await delay(180);
    const found = mockStore.bills.find(
      (b) => b.id === billIdOrNumber || b.billNumber.toUpperCase() === billIdOrNumber.toUpperCase(),
    );
    if (!found) throw new Error(`Bill ${billIdOrNumber} not found.`);
    return { ...found };
  },

  async createBill(
    payload: Omit<HospitalBill, 'id' | 'billNumber'>,
  ): Promise<HospitalBill> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<HospitalBill>('/hospital/bills', payload);
      return data;
    }
    await delay(360);
    const billNumber = generateNextId('BILL', mockStore.bills.map((b) => b.billNumber), 1001);
    const created: HospitalBill = {
      ...payload,
      id: `BILL-${Date.now().toString().slice(-6)}`,
      billNumber,
    };
    mockStore.bills.unshift(created);
    persistMockStore();
    return { ...created };
  },

  async updateBill(billId: string, patch: Partial<HospitalBill>): Promise<HospitalBill> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.patch<HospitalBill>(`/hospital/bills/${billId}`, patch);
      return data;
    }
    await delay(300);
    const idx = mockStore.bills.findIndex((b) => b.id === billId || b.billNumber === billId);
    if (idx === -1) throw new Error(`Bill ${billId} not found.`);
    mockStore.bills[idx] = { ...mockStore.bills[idx], ...patch };
    persistMockStore();
    return { ...mockStore.bills[idx] };
  },
};
