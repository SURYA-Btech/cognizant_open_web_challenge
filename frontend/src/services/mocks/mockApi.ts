import {
  INITIAL_AGENT_LOGS,
  INITIAL_AGENTS,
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

/**
 * In-memory mutable mock database so that creating claims, applications,
 * pre-authorizations, bulk verification batches, and ticket updates persist
 * seamlessly across navigation within the session.
 * Never store real medical documents here or in localStorage.
 */
export const mockStore = {
  customers: structuredClone(INITIAL_CUSTOMERS),
  plans: structuredClone(INSURANCE_PLANS),
  policies: structuredClone(INITIAL_POLICIES),
  hospitals: structuredClone(INITIAL_HOSPITALS),
  claims: structuredClone(INITIAL_CLAIMS),
  preAuths: structuredClone(INITIAL_PRE_AUTHS),
  verifications: structuredClone(INITIAL_VERIFICATIONS),
  bulkBatches: structuredClone(INITIAL_BULK_BATCHES),
  agents: structuredClone(INITIAL_AGENTS),
  agentLogs: structuredClone(INITIAL_AGENT_LOGS),
  corporateAccounts: structuredClone(INITIAL_CORPORATE_ACCOUNTS),
  corporateEmployees: structuredClone(INITIAL_CORPORATE_EMPLOYEES),
  enrollmentRequests: structuredClone(INITIAL_ENROLLMENT_REQUESTS),
  notifications: structuredClone(INITIAL_NOTIFICATIONS),
  tickets: structuredClone(INITIAL_TICKETS),
  applications: structuredClone(INITIAL_APPLICATIONS),
  auditLogs: structuredClone(INITIAL_AUDIT_LOGS),
};
