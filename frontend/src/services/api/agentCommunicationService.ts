import type { AgentEvent, HospitalRequest } from '@/types/request';
import type { AgentActivityLog, AgentStatusCard } from '@/types/agent';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { mockStore } from '../mocks/mockApi';

/**
 * Proposed backend contracts (pending backend team implementation):
 *   GET /api/agents/requests/:requestId
 *   GET /api/agents/requests/:requestId/events
 *   GET /api/agents/activity
 */
export const agentCommunicationService = {
  async getAgentStatuses(): Promise<AgentStatusCard[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AgentStatusCard[]>('/agents/status');
      return data;
    }
    await delay(200);
    return [...mockStore.agents];
  },

  async getActivity(): Promise<AgentActivityLog[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AgentActivityLog[]>('/agents/activity');
      return data;
    }
    await delay(200);
    return [...mockStore.agentLogs];
  },

  async getRequestTrace(requestId: string): Promise<HospitalRequest> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<HospitalRequest>(`/agents/requests/${requestId}`);
      return data;
    }
    await delay(180);
    const found = mockStore.hospitalRequests.find(
      (r) => r.requestId.toUpperCase() === requestId.toUpperCase() || r.id === requestId,
    );
    if (!found) throw new Error(`Agent trace ${requestId} not found.`);
    return { ...found };
  },

  async getRequestEvents(requestId: string): Promise<AgentEvent[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AgentEvent[]>(`/agents/requests/${requestId}/events`);
      return data;
    }
    await delay(150);
    const req = mockStore.hospitalRequests.find(
      (r) => r.requestId.toUpperCase() === requestId.toUpperCase(),
    );
    return req ? [...req.events] : [];
  },

  async getAllEvents(): Promise<AgentEvent[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AgentEvent[]>('/agents/events');
      return data;
    }
    await delay(180);
    return mockStore.hospitalRequests
      .flatMap((r) => r.events)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  },
};
