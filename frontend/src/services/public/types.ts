export type PublicAgentId =
  | 'coordinator'
  | 'policy'
  | 'premium'
  | 'comparison'
  | 'claims'
  | 'coverage';

export interface PublicAgentInfo {
  id: PublicAgentId;
  name: string;
  shortName: string;
  role: string;
  description: string;
  color: 'navy' | 'blue' | 'teal' | 'indigo' | 'emerald' | 'amber';
}

export interface AgentTraceStep {
  id: string;
  agentId: PublicAgentId;
  agentName: string;
  task: string;
  handoffTo?: string;
  status: 'pending' | 'processing' | 'completed';
  summary: string;
  durationMs: number;
}

export interface SamplePolicy {
  id: string;
  insurer: string;
  name: string;
  category: 'Individual' | 'Family Floater' | 'Senior Citizen' | 'Accident';
  tagline: string;
  coverageOptions: number[];
  defaultSumInsured: number;
  baseAnnualPremium: number;
  roomRentLimit: string;
  initialWaitingPeriod: string;
  pedWaitingPeriod: string;
  specifiedIllnessWait: string;
  copay: string;
  deductible: string;
  noClaimBonus: string;
  networkHospitals: string;
  keyBenefits: string[];
  exclusions: string[];
  eligibility: string;
  recommendedFor: string;
  isPopular?: boolean;
}

export interface PolicyCardPayload {
  id: string;
  insurer: string;
  name: string;
  sumInsured: number;
  estimatedPremium: number;
  waitingPeriod: string;
  highlights: string[];
  exclusions?: string[];
}

export interface PremiumBreakdownPayload {
  planName: string;
  coverageAmount: number;
  membersLabel: string;
  durationYears: number;
  items: Array<{ label: string; amount: number; kind: 'base' | 'loading' | 'discount' | 'tax' }>;
  subtotal: number;
  gst: number;
  totalEstimated: number;
  multiYearSavings?: number;
  factors: string[];
  disclaimer: string;
}

export interface ComparisonTablePayload {
  headers: string[];
  rows: Array<{ feature: string; values: string[]; highlight?: boolean }>;
}

export interface ChecklistPayload {
  title: string;
  items: string[];
  note?: string;
}

export type ResponseBlock =
  | { type: 'heading'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; title?: string; items: string[] }
  | { type: 'steps'; title?: string; items: Array<{ title: string; description: string }> }
  | { type: 'policy_cards'; title?: string; cards: PolicyCardPayload[] }
  | { type: 'premium_breakdown'; data: PremiumBreakdownPayload }
  | { type: 'comparison_table'; title?: string; table: ComparisonTablePayload }
  | { type: 'checklist'; data: ChecklistPayload }
  | { type: 'warning'; title: string; text: string };

export interface ChatConversationMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  attachmentName?: string;
  timestamp: string;
  agentName?: string;
  agentId?: PublicAgentId;
  blocks?: ResponseBlock[];
  trace?: AgentTraceStep[];
  followUpSuggestions?: string[];
  isSimulated?: boolean;
}

export interface ChatConversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatConversationMessage[];
}

export interface PublicChatRequest {
  conversationId: string;
  message: string;
  attachmentName?: string;
  context?: {
    source?: string;
    policyIds?: string[];
    serviceData?: Record<string, unknown>;
  };
}

export interface PublicChatResponse {
  conversationId: string;
  primaryAgentId: PublicAgentId;
  primaryAgentName: string;
  summaryText: string;
  blocks: ResponseBlock[];
  trace: AgentTraceStep[];
  followUpSuggestions: string[];
  isSimulated: boolean;
  timestamp: string;
}

export interface ExtractedPolicyDetails {
  policyNumber: string;
  insurer: string;
  planName: string;
  policyHolder: string;
  status: 'Active' | 'Expiring Soon';
  sumInsured: number;
  remainingBalance: number;
  validFrom: string;
  validUntil: string;
  coveredMembers: string[];
  roomRentLimit: string;
  copay: string;
  deductible: string;
  waitingPeriods: Array<{ category: string; duration: string; status: 'Completed' | 'In Progress' }>;
  keyBenefits: string[];
  keyExclusions: string[];
  sourceLabel: string;
  isDemoExtraction: boolean;
}

export type LLMProviderId = 'gemini' | 'openai' | 'anthropic';

export interface LLMProviderOption {
  id: LLMProviderId;
  name: string;
  description: string;
  models: Array<{ id: string; label: string }>;
  keyPrefixHint: string;
}

export interface LLMSessionConfig {
  mode: 'platform' | 'byok';
  provider: LLMProviderId;
  model: string;
  hasApiKey: boolean;
  maskedKeyPreview?: string;
  lastTestedAt?: string;
  lastTestStatus?: 'success' | 'error';
  lastTestMessage?: string;
}
