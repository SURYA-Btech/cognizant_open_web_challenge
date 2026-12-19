import type { AssistantChatRequest, AssistantChatResponse, Conversation } from '@/types/agent';
import { API_CONFIG } from '@/utils/constants';
import { apiClient } from './client';
import { assistantService } from './assistantService';
import { loadConversations, saveConversations } from '../mocks/mockApi';

/**
 * Proposed backend contracts (pending backend team implementation):
 *   POST /api/agents/insurance/chat
 *   GET  /api/agents/insurance/conversations
 */
export const insuranceAgentService = {
  async sendMessage(request: AssistantChatRequest): Promise<AssistantChatResponse> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<AssistantChatResponse>('/agents/insurance/chat', request);
      return data;
    }
    return assistantService.sendMessage({ ...request, role: 'admin' });
  },

  async getConversations(): Promise<Conversation[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<Conversation[]>('/agents/insurance/conversations');
      return data;
    }
    return loadConversations('admin') ?? [];
  },

  saveLocalConversations(conversations: Conversation[]): void {
    saveConversations('admin', conversations);
  },
};
