import type { UserRole } from './auth';

export type AssistantResponseType =
  | 'text'
  | 'policy_details'
  | 'premium_quote'
  | 'hospital_results'
  | 'claim_status'
  | 'verification_results'
  | 'confirmation_required'
  | 'application_status'
  | 'error';

export interface AssistantAction {
  label: string;
  type: 'navigate' | 'confirm' | 'cancel' | 'edit' | 'retry';
  path?: string;
  payload?: Record<string, unknown>;
}

export interface AgentActivityStep {
  label: string;
  status: 'completed' | 'active' | 'pending' | 'error';
  agent?: string;
  durationMs?: number;
}

export interface AssistantChatRequest {
  conversation_id: string;
  message: string;
  role: UserRole;
  context?: Record<string, unknown>;
}

export interface AssistantChatResponse {
  conversation_id: string;
  message: string;
  agent: string;
  response_type: AssistantResponseType;
  data?: Record<string, unknown>;
  actions?: AssistantAction[];
  activity_steps?: AgentActivityStep[];
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  agent?: string;
  responseType?: AssistantResponseType;
  data?: Record<string, unknown>;
  actions?: AssistantAction[];
  activitySteps?: AgentActivityStep[];
  isError?: boolean;
  confirmedState?: 'confirmed' | 'cancelled';
}

export interface Conversation {
  id: string;
  title: string;
  role: UserRole;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface AgentStatusCard {
  id: string;
  name: string;
  key: string;
  description: string;
  availability: 'Operational' | 'Degraded' | 'Maintenance';
  requestsProcessed: number;
  successfulRequests: number;
  failedRequests: number;
  avgResponseTimeMs: number;
  lastHeartbeat: string;
}

export interface AgentActivityLog {
  id: string;
  traceId: string;
  timestamp: string;
  sourceAgent: string;
  targetAgent: string;
  requestType: string;
  portal: UserRole;
  durationMs: number;
  toolStatus: 'Success' | 'Warning' | 'Failed' | 'Awaiting Human Approval';
  summary: string;
  errorDetail?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  role: UserRole;
  action: string;
  resource: string;
  outcome: 'Success' | 'Flagged' | 'Denied';
  ipAddress: string;
}
