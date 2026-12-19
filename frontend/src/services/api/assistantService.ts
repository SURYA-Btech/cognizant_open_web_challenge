import type {
  AssistantChatRequest,
  AssistantChatResponse,
  AgentActivityLog,
  AgentStatusCard,
  AuditLog,
} from '@/types/agent';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { mockStore } from '../mocks/mockApi';

export const assistantService = {
  async sendMessage(request: AssistantChatRequest): Promise<AssistantChatResponse> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<AssistantChatResponse>('/assistant/chat', request);
      return data;
    }

    await delay(850);
    const msg = request.message.toLowerCase();
    const now = new Date().toISOString();

    if (msg.includes('error') || msg.includes('fail test')) {
      throw new Error('Assistant service timed out while contacting the specialist agent. Please retry.');
    }

    const baseSteps = (agentName: string, serviceLabel: string) => [
      { label: 'Understanding request', status: 'completed' as const, agent: 'orchestrator_agent', durationMs: 120 },
      { label: 'Routing to specialist agent', status: 'completed' as const, agent: agentName, durationMs: 140 },
      { label: serviceLabel, status: 'completed' as const, agent: agentName, durationMs: 310 },
      { label: 'Retrieving verified results', status: 'completed' as const, agent: agentName, durationMs: 190 },
      { label: 'Preparing response', status: 'completed' as const, agent: 'orchestrator_agent', durationMs: 90 },
    ];

    if (request.role === 'hospital' && (msg.includes('bulk') || msg.includes('10 patient') || msg.includes('verify'))) {
      const batch = mockStore.bulkBatches[0];
      return {
        conversation_id: request.conversation_id,
        message: `Batch ${batch.requestId} returned structured verification results for ${batch.totalRecords} patients. Active policy status does not guarantee treatment approval until pre-authorization review completes.`,
        agent: 'hospital_agent',
        response_type: 'verification_results',
        data: {
          request_id: batch.requestId,
          total_records: batch.totalRecords,
          verified_count: batch.verifiedCount,
          additional_info_count: batch.additionalInfoCount,
          ineligible_count: batch.ineligibleCount,
          rows: batch.results.slice(0, 5).map((r) => ({
            patient_id: r.patientId,
            patient_name: r.patientName,
            policy_number: r.policyNumber,
            status: r.verificationStatus,
            available_coverage: r.availableCoverage,
          })),
        },
        actions: [
          { label: 'Open Bulk Verification', type: 'navigate', path: '/hospital/bulk-verification' },
          { label: 'View Agent Comm', type: 'navigate', path: '/hospital/communication' },
        ],
        activity_steps: baseSteps('hospital_agent', 'Checking 10 patient policies (A2A)'),
        timestamp: now,
      };
    }

    if (msg.includes('policy') && (msg.includes('active') || msg.includes('status') || msg.includes('cover'))) {
      const policy = mockStore.policies[0];
      return {
        conversation_id: request.conversation_id,
        message: 'Here is the verified summary for your active health insurance policy:',
        agent: 'policy_agent',
        response_type: 'policy_details',
        data: {
          policy_number: policy.policyNumber,
          plan_name: policy.planName,
          status: policy.status,
          sum_insured: policy.sumInsured,
          remaining_coverage: policy.remainingCoverage,
          expiry_date: policy.expiryDate,
          covered_members: policy.coveredMembers.length,
        },
        actions: [
          {
            label: 'View Policy',
            type: 'navigate',
            path: request.role === 'customer' ? `/customer/policies?selected=${policy.policyNumber}` : `/${request.role}`,
          },
        ],
        activity_steps: baseSteps('policy_agent', 'Checking policy information'),
        timestamp: now,
      };
    }

    if (msg.includes('premium') || msg.includes('calculate') || msg.includes('quote')) {
      return {
        conversation_id: request.conversation_id,
        message: 'Here is an illustrative mock quotation for a Family Floater (₹10,00,000 coverage). Final premiums are calculated strictly by the authorized pricing service, not by the AI assistant.',
        agent: 'customer_service_agent',
        response_type: 'premium_quote',
        data: {
          plan_name: 'MediSure Family Shield Plus',
          coverage_amount: 1000000,
          base_premium: 15456,
          age_loading: 6344,
          discount: 1744,
          tax_amount: 3610,
          total_estimated: 23666,
          quote_reference: 'QT-DEMO-84219',
        },
        actions: [
          { label: 'Open Premium Calculator', type: 'navigate', path: '/customer/calculator' },
        ],
        activity_steps: baseSteps('customer_service_agent', 'Calling mock pricing service'),
        timestamp: now,
      };
    }

    if (msg.includes('hospital') || msg.includes('network') || msg.includes('cashless')) {
      const hospitals = mockStore.hospitals.filter((h) => h.cashlessAvailable).slice(0, 3);
      return {
        conversation_id: request.conversation_id,
        message: 'These network hospitals currently support cashless pre-authorization workflows. Please note network status does not automatically guarantee coverage.',
        agent: 'hospital_agent',
        response_type: 'hospital_results',
        data: {
          hospitals: hospitals.map((h) => ({
            id: h.id,
            name: h.name,
            city: h.city,
            network_status: h.networkStatus,
            specialities: h.specialities.slice(0, 3),
          })),
        },
        actions: [
          { label: 'Browse Hospital Directory', type: 'navigate', path: '/customer/hospitals' },
        ],
        activity_steps: baseSteps('hospital_agent', 'Querying network directory'),
        timestamp: now,
      };
    }

    if (msg.includes('submit') && msg.includes('claim')) {
      return {
        conversation_id: request.conversation_id,
        message: 'Ready to prepare your reimbursement claim request? Please review and confirm before sending to the mock claims workflow. The AI assistant cannot independently approve or reject claims.',
        agent: 'claims_agent',
        response_type: 'confirmation_required',
        data: {
          title: 'Ready to submit your reimbursement claim?',
          policy_number: 'MS-10021',
          claim_type: 'Reimbursement',
          hospital_name: 'NovaCare Multispeciality Hospital',
          estimated_amount: 32500,
          documents: ['Discharge Summary', 'Itemized Bill', 'Consultation Notes'],
        },
        actions: [
          { label: 'Confirm Submission', type: 'confirm' },
          { label: 'Edit Details', type: 'navigate', path: '/customer/claims' },
          { label: 'Cancel', type: 'cancel' },
        ],
        activity_steps: baseSteps('claims_agent', 'Preparing claim submission summary'),
        timestamp: now,
      };
    }

    if (msg.includes('claim')) {
      const claim = mockStore.claims[1];
      return {
        conversation_id: request.conversation_id,
        message: 'Here is the latest status from the claims workflow:',
        agent: 'claims_agent',
        response_type: 'claim_status',
        data: {
          claim_number: claim.claimNumber,
          policy_number: claim.policyNumber,
          hospital_name: claim.hospitalName,
          claim_type: claim.claimType,
          claim_amount: claim.claimAmount,
          status: claim.status,
          submitted_date: claim.submittedDate,
          remarks: claim.remarks || 'Assessment in progress by authorized review team.',
        },
        actions: [
          { label: 'Track Claims', type: 'navigate', path: request.role === 'hospital' ? '/hospital/claims' : request.role === 'admin' ? '/admin/claims' : '/customer/claims' },
        ],
        activity_steps: baseSteps('claims_agent', 'Checking claim status'),
        timestamp: now,
      };
    }

    if (msg.includes('accident')) {
      return {
        conversation_id: request.conversation_id,
        message: 'Your Accident Guard 360 policy (MS-10022) covers qualifying accidental injuries from Day 1 with zero waiting period. Accidental hospitalization is covered up to ₹2,50,000, alongside Permanent Total Disability (₹15,00,000) and Accidental Death Benefit (₹15,00,000). Required documents include ER notes, itemized bill, and incident/MLC summary where applicable.',
        agent: 'policy_agent',
        response_type: 'policy_details',
        data: {
          policy_number: 'MS-10022',
          plan_name: 'MediSure Accident Guard 360',
          status: 'Expiring Soon',
          sum_insured: 1500000,
          remaining_coverage: 1500000,
          expiry_date: '2027-01-19',
          covered_members: 1,
        },
        actions: [{ label: 'View Accident Coverage', type: 'navigate', path: '/customer/policies?selected=MS-10022' }],
        activity_steps: baseSteps('policy_agent', 'Reviewing accident policy terms'),
        timestamp: now,
      };
    }

    if (msg.includes('document')) {
      return {
        conversation_id: request.conversation_id,
        message: 'For cashless hospitalization pre-authorization, please keep these documents ready:\n\n• MediSure E-Health Card or Policy Number\n• Government-issued Photo ID of the patient\n• Treating doctor consultation note & admission advice\n• Diagnostic reports supporting hospitalization (ECG, MRI, lab reports)\n• Estimated treatment cost sheet signed by the hospital TPA desk',
        agent: 'customer_service_agent',
        response_type: 'text',
        actions: [{ label: 'Submit Claim', type: 'navigate', path: '/customer/claims' }],
        activity_steps: baseSteps('customer_service_agent', 'Retrieving document checklist'),
        timestamp: now,
      };
    }

    if (msg.includes('application')) {
      const app = mockStore.applications[0];
      return {
        conversation_id: request.conversation_id,
        message: 'Here is the status of your recent application record:',
        agent: 'customer_service_agent',
        response_type: 'application_status',
        data: {
          reference_number: app.referenceNumber,
          plan_name: app.planName,
          status: app.status,
          submitted_date: app.submittedDate,
          coverage_amount: app.coverageAmount,
        },
        actions: [{ label: 'Explore Plans', type: 'navigate', path: '/customer/plans' }],
        activity_steps: baseSteps('customer_service_agent', 'Fetching application status'),
        timestamp: now,
      };
    }

    return {
      conversation_id: request.conversation_id,
      message: `I'm connected as your MediSure AI assistant for the ${request.role} portal. You can ask about policy coverage, claim status, premium estimates, cashless hospitals, accident benefits, or bulk patient verification workflows.`,
      agent: 'orchestrator_agent',
      response_type: 'text',
      activity_steps: baseSteps('orchestrator_agent', 'Generating guided options'),
      timestamp: now,
    };
  },
};

export const agentService = {
  async getAgentStatuses(): Promise<AgentStatusCard[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AgentStatusCard[]>('/agents/status');
      return data;
    }
    await delay(250);
    return [...mockStore.agents];
  },

  async getActivityLogs(): Promise<AgentActivityLog[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AgentActivityLog[]>('/agents/activity');
      return data;
    }
    await delay(250);
    return [...mockStore.agentLogs];
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AuditLog[]>('/admin/audit-logs');
      return data;
    }
    await delay(250);
    return [...mockStore.auditLogs];
  },
};
