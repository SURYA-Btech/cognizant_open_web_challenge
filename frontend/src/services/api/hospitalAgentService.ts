import type { AssistantChatRequest, AssistantChatResponse, Conversation } from '@/types/agent';
import { API_CONFIG } from '@/utils/constants';
import { apiClient } from './client';
import { assistantService } from './assistantService';
import { loadConversations, saveConversations } from '../mocks/mockApi';

/**
 * Proposed backend contracts (pending backend team implementation):
 *   POST /api/agents/hospital/chat
 *   GET  /api/agents/hospital/conversations
 *   GET  /api/agents/hospital/conversations/:id
 */
export const hospitalAgentService = {
  async sendMessage(request: AssistantChatRequest): Promise<AssistantChatResponse> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<AssistantChatResponse>('/agents/hospital/chat', request);
      return data;
    }
    return assistantService.sendMessage({ ...request, role: 'hospital' });
  },

  async getConversations(): Promise<Conversation[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Conversation[]>('/agents/hospital/conversations');
      return data;
    }
    return loadConversations('hospital') ?? [];
  },

  async getConversationById(id: string): Promise<Conversation | undefined> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Conversation>(`/agents/hospital/conversations/${id}`);
      return data;
    }
    return (loadConversations('hospital') ?? []).find((c) => c.id === id);
  },

  saveLocalConversations(conversations: Conversation[]): void {
    saveConversations('hospital', conversations);
  },
};
