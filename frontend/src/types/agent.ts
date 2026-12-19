import type { UserRole } from './auth';

export type AssistantResponseType =
  | 'text'
  | 'policy_details'
  | 'patient_verification'
  | 'bill_summary'
  | 'premium_quote'
  | 'hospital_results'
  | 'claim_status'
  | 'cashless_request'
  | 'verification_results'
  | 'confirmation_required'
  | 'application_status'
  | 'fraud_summary'
  | 'pending_requests'
  | 'error';

export interface AssistantAction {
  label: string;
  type: 'navigate' | 'confirm' | 'cancel' | 'edit' | 'retry' | 'download_report' | 'submit_cashless' | 'submit_claim';
  path?: string;
  payload?: Record<string, unknown>;
}

export interface AgentActivityStep {
  label: string;
  status: 'completed' | 'active' | 'pending' | 'error' | 'manual_review';
  agent?: string;
  receivingAgent?: string;
  taskType?: string;
  timestamp?: string;
  durationMs?: number;
  summary?: string;
}

export interface PatientChatContext {
  patientId: string;
  patientName: string;
  policyNumber: string;
  hospitalId: string;
  hospitalName: string;
  insuranceCompany: string;
  treatment?: string;
  billNumber?: string;
}

export interface AssistantChatRequest {
  conversation_id: string;
  message: string;
  role: UserRole;
  request_id?: string;
  patient_context?: PatientChatContext;
  context?: Record<string, unknown>;
}

export interface AssistantChatResponse {
  conversation_id: string;
  request_id?: string;
  message: string;
  agent: string;
  response_type: AssistantResponseType;
  data?: Record<string, unknown>;
  actions?: AssistantAction[];
  activity_steps?: AgentActivityStep[];
  timestamp: string;
  is_simulated?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  requestId?: string;
  agent?: string;
  responseType?: AssistantResponseType;
  data?: Record<string, unknown>;
  actions?: AssistantAction[];
  activitySteps?: AgentActivityStep[];
  isError?: boolean;
  isSimulated?: boolean;
  confirmedState?: 'confirmed' | 'cancelled';
}

export interface Conversation {
  id: string;
  title: string;
  role: UserRole;
  updatedAt: string;
  patientContext?: PatientChatContext;
  messages: ChatMessage[];
}

export interface AgentStatusCard {
  id: string;
  name: string;
  key: string;
  role?: string;
  currentTask?: string;
  activeRequestId?: string;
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
