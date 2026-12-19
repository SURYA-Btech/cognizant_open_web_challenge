import type { HospitalPatient, MedicalDocumentRef } from '@/types/patient';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { generateNextId, mockStore, persistMockStore } from '../mocks/mockApi';

/**
 * Proposed backend contracts (pending backend team implementation):
 *   GET   /api/hospital/patients
 *   GET   /api/hospital/patients/:id
 *   POST  /api/hospital/patients
 *   PATCH /api/hospital/patients/:id
 *   GET   /api/documents?patientId=:id
 *   POST  /api/documents/upload
 */
export const patientService = {
  async getPatients(): Promise<HospitalPatient[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<HospitalPatient[]>('/hospital/patients');
      return data;
    }
    await delay(220);
    return [...mockStore.patients];
  },

  async getPatientById(patientId: string): Promise<HospitalPatient> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<HospitalPatient>(`/hospital/patients/${patientId}`);
      return data;
    }
    await delay(180);
    const found = mockStore.patients.find(
      (p) => p.id.toUpperCase() === patientId.trim().toUpperCase(),
    );
    if (!found) {
      throw new Error(`Patient ${patientId} not found in hospital registry.`);
    }
    return { ...found };
  },

  async createPatient(
    payload: Omit<HospitalPatient, 'id' | 'verificationStatus' | 'totalCoverage' | 'usedCoverage' | 'remainingCoverage' | 'cashlessEligible'>,
  ): Promise<HospitalPatient> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<HospitalPatient>('/hospital/patients', payload);
      return data;
    }
    await delay(380);
    const policy = mockStore.policies.find(
      (p) => p.policyNumber.toUpperCase() === payload.policyNumber.trim().toUpperCase(),
    );
    const newId = generateNextId('PAT', mockStore.patients.map((p) => p.id), 1001);
    const created: HospitalPatient = {
      ...payload,
      id: newId,
      verificationStatus: 'Not Verified',
      policyStatus: policy
        ? (policy.status === 'Lapsed' ? 'Expired' : policy.status)
        : 'Not Found',
      totalCoverage: policy?.sumInsured ?? 0,
      usedCoverage: policy?.usedCoverage ?? 0,
      remainingCoverage: policy?.remainingCoverage ?? 0,
      cashlessEligible: policy ? policy.status === 'Active' : false,
    };
    mockStore.patients.unshift(created);
    persistMockStore();
    return { ...created };
  },

  async updatePatient(patientId: string, patch: Partial<HospitalPatient>): Promise<HospitalPatient> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.patch<HospitalPatient>(`/hospital/patients/${patientId}`, patch);
      return data;
    }
    await delay(280);
    const idx = mockStore.patients.findIndex((p) => p.id === patientId);
    if (idx === -1) throw new Error(`Patient ${patientId} not found.`);
    mockStore.patients[idx] = { ...mockStore.patients[idx], ...patch };
    persistMockStore();
    return { ...mockStore.patients[idx] };
  },

  async getDocuments(patientId?: string): Promise<MedicalDocumentRef[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<MedicalDocumentRef[]>('/documents', {
        params: patientId ? { patientId } : undefined,
      });
      return data;
    }
    await delay(180);
    return patientId
      ? mockStore.medicalDocuments.filter((d) => d.patientId === patientId)
      : [...mockStore.medicalDocuments];
  },

  async uploadDocumentMetadata(
    doc: Omit<MedicalDocumentRef, 'id' | 'uploadedDate'>,
  ): Promise<MedicalDocumentRef> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<MedicalDocumentRef>('/documents/upload', doc);
      return data;
    }
    await delay(300);
    const created: MedicalDocumentRef = {
      ...doc,
      id: `MDOC-${Date.now().toString().slice(-6)}`,
      uploadedDate: new Date().toISOString().slice(0, 10),
    };
    mockStore.medicalDocuments.unshift(created);
    persistMockStore();
    return created;
  },
};
