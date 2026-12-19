import {
  INITIAL_AGENT_LOGS,
  INITIAL_APPLICATIONS,
  INITIAL_AUDIT_LOGS,
  INITIAL_BULK_BATCHES,
  INITIAL_CLAIMS,
  INITIAL_CORPORATE_ACCOUNTS,
  INITIAL_CORPORATE_EMPLOYEES,
  INITIAL_CUSTOMERS,
  INITIAL_ENROLLMENT_REQUESTS,
  INITIAL_HOSPITALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POLICIES,
  INITIAL_PRE_AUTHS,
  INITIAL_TICKETS,
  INITIAL_VERIFICATIONS,
  INSURANCE_PLANS,
} from './mockData';
import {
  EXTRA_DEMO_POLICIES,
  INITIAL_BILLS,
  INITIAL_FRAUD_ALERTS,
  INITIAL_HOSPITAL_REQUESTS,
  INITIAL_MEDICAL_DOCUMENTS,
  INITIAL_PATIENTS,
  SEVEN_CORE_AGENTS,
} from './mockAgentEvents';
import type { Conversation } from '@/types/agent';
import type { UserRole } from '@/types/auth';

const STORAGE_KEY = 'medisure_ai_demo_store_v2';
const CONV_STORAGE_PREFIX = 'medisure_ai_conversations_v2_';

function createInitialState() {
  return {
    customers: structuredClone(INITIAL_CUSTOMERS),
    plans: structuredClone(INSURANCE_PLANS),
    policies: [...structuredClone(EXTRA_DEMO_POLICIES), ...structuredClone(INITIAL_POLICIES)],
    hospitals: structuredClone(INITIAL_HOSPITALS),
    patients: structuredClone(INITIAL_PATIENTS),
    bills: structuredClone(INITIAL_BILLS),
    medicalDocuments: structuredClone(INITIAL_MEDICAL_DOCUMENTS),
    hospitalRequests: structuredClone(INITIAL_HOSPITAL_REQUESTS),
    fraudAlerts: structuredClone(INITIAL_FRAUD_ALERTS),
    claims: structuredClone(INITIAL_CLAIMS),
    preAuths: structuredClone(INITIAL_PRE_AUTHS),
    verifications: structuredClone(INITIAL_VERIFICATIONS),
    bulkBatches: structuredClone(INITIAL_BULK_BATCHES),
    agents: structuredClone(SEVEN_CORE_AGENTS),
    agentLogs: structuredClone(INITIAL_AGENT_LOGS),
    corporateAccounts: structuredClone(INITIAL_CORPORATE_ACCOUNTS),
    corporateEmployees: structuredClone(INITIAL_CORPORATE_EMPLOYEES),
    enrollmentRequests: structuredClone(INITIAL_ENROLLMENT_REQUESTS),
    notifications: structuredClone(INITIAL_NOTIFICATIONS),
    tickets: structuredClone(INITIAL_TICKETS),
    applications: structuredClone(INITIAL_APPLICATIONS),
    auditLogs: structuredClone(INITIAL_AUDIT_LOGS),
  };
}

export type MockStoreState = ReturnType<typeof createInitialState>;

function loadFromStorage(): MockStoreState {
  const defaults = createInitialState();
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaults;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<MockStoreState>;
    return {
      ...defaults,
      ...parsed,
      // Keep the 7 canonical agents fresh if schema upgraded
      agents: parsed.agents && parsed.agents.length >= 7 ? parsed.agents : defaults.agents,
    };
  } catch {
    return defaults;
  }
}

/**
 * Shared browser-local mock database powering BOTH the Hospital Workspace
 * (NovaCare Hospital) and Insurance Company Workspace (MediSure AI).
 *
 * IMPORTANT: localStorage persists ONLY inside this browser on this device.
 * It does NOT synchronize across different computers or browsers.
 * Real multi-organization sync requires the backend API database.
 */
export const mockStore: MockStoreState = loadFromStorage();

export function persistMockStore(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mockStore));
  } catch {
    // Ignore quota errors in restricted environments
  }
}

export function resetMockStore(): void {
  const fresh = createInitialState();
  Object.assign(mockStore, fresh);
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      (['hospital', 'admin', 'customer', 'corporate'] as UserRole[]).forEach((role) => {
        window.localStorage.removeItem(`${CONV_STORAGE_PREFIX}${role}`);
      });
    } catch {
      // Ignore storage errors
    }
  }
}

export function loadConversations(role: UserRole): Conversation[] | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(`${CONV_STORAGE_PREFIX}${role}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Conversation[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function saveConversations(role: UserRole, conversations: Conversation[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(`${CONV_STORAGE_PREFIX}${role}`, JSON.stringify(conversations.slice(0, 20)));
  } catch {
    // Ignore storage errors
  }
}

export function generateNextId(prefix: string, existingValues: string[], startNum = 1001): string {
  let max = startNum - 1;
  for (const val of existingValues) {
    const match = val.match(new RegExp(`^${prefix}(\\d+)$`));
    if (match) {
      const n = Number(match[1]);
      if (n > max) max = n;
    }
  }
  return `${prefix}${max + 1}`;
}
