import type {
  AgentActivityLog,
  AgentActivityStep,
  AgentStatusCard,
  AssistantChatRequest,
  AssistantChatResponse,
  AuditLog,
} from '@/types/agent';
import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from './client';
import { generateNextId, mockStore, persistMockStore } from '../mocks/mockApi';
import { buildVerificationEvents } from '../mocks/mockAgentEvents';

function buildHospitalA2ASteps(
  requestId: string,
  taskLabel: string,
  status: 'completed' | 'manual_review' | 'error' = 'completed',
): AgentActivityStep[] {
  const now = Date.now();
  const ts = (offset: number) => new Date(now + offset).toISOString();
  return [
    { label: 'Request received', status: 'completed', agent: 'Hospital Nurse', receivingAgent: 'Hospital AI Agent', taskType: 'Intake', timestamp: ts(-1800), durationMs: 40, summary: 'Received request inside Hospital AI workspace.' },
    { label: 'Hospital agent preparing request', status: 'completed', agent: 'Hospital AI Agent', receivingAgent: 'Hospital AI Agent', taskType: 'Context Prep', timestamp: ts(-1500), durationMs: 95, summary: 'Attached selected patient & policy metadata.' },
    { label: 'Connecting to insurance agent', status: 'completed', agent: 'Hospital AI Agent', receivingAgent: 'Insurance AI Agent', taskType: 'A2A API Exchange', timestamp: ts(-1200), durationMs: 180, summary: `Sent request ${requestId} via backend API bridge (Demo Mode).` },
    { label: 'Insurance agent received request', status: 'completed', agent: 'Insurance AI Agent', receivingAgent: 'Policy Verification Agent', taskType: 'Routing', timestamp: ts(-900), durationMs: 110, summary: 'Authenticated hospital HOSP-01 and routed query.' },
    { label: taskLabel, status: status === 'error' ? 'error' : status === 'manual_review' ? 'manual_review' : 'completed', agent: 'Policy Verification Agent', receivingAgent: 'Insurance AI Agent', taskType: 'Policy & Coverage Check', timestamp: ts(-600), durationMs: 260, summary: 'Evaluated policy status, validity, balance, and cashless rules.' },
    { label: 'Response received & completed', status, agent: 'Insurance AI Agent', receivingAgent: 'Hospital AI Agent', taskType: 'Response', timestamp: ts(-150), durationMs: 120, summary: `Returned structured result for ${requestId}.` },
  ];
}

function findPatientFromRequest(request: AssistantChatRequest) {
  if (request.patient_context?.patientId) {
    const p = mockStore.patients.find(
      (pt) => pt.id.toUpperCase() === request.patient_context!.patientId.toUpperCase(),
    );
    if (p) return p;
  }
  const patMatch = request.message.match(/\b(PAT\d{3,4})\b/i);
  if (patMatch) {
    const p = mockStore.patients.find(
      (pt) => pt.id.toUpperCase() === patMatch[1].toUpperCase(),
    );
    if (p) return p;
  }
  const polMatch = request.message.match(/\b(POL\d{3,4}|MS-\d{4,6})\b/i);
  if (polMatch) {
    const p = mockStore.patients.find(
      (pt) => pt.policyNumber.toUpperCase() === polMatch[1].toUpperCase(),
    );
    if (p) return p;
  }
  return undefined;
}

export const assistantService = {
  async sendMessage(request: AssistantChatRequest): Promise<AssistantChatResponse> {
    if (!API_CONFIG.useMocks) {
      const endpoint =
        request.role === 'hospital'
          ? '/agents/hospital/chat'
          : request.role === 'admin'
            ? '/agents/insurance/chat'
            : '/assistant/chat';
      const { data } = await apiClient.post<AssistantChatResponse>(endpoint, request);
      return data;
    }

    await delay(900);
    const msg = request.message.toLowerCase();
    const now = new Date().toISOString();

    if (msg.includes('error') || msg.includes('fail test')) {
      throw new Error('Assistant service timed out while contacting the specialist agent. Please retry.');
    }

    const baseSteps = (agentName: string, serviceLabel: string): AgentActivityStep[] => [
      { label: 'Understanding request', status: 'completed', agent: 'Orchestrator Agent', receivingAgent: agentName, taskType: 'Intent Routing', timestamp: now, durationMs: 120 },
      { label: 'Routing to specialist agent', status: 'completed', agent: 'Orchestrator Agent', receivingAgent: agentName, taskType: 'Dispatch', timestamp: now, durationMs: 140 },
      { label: serviceLabel, status: 'completed', agent: agentName, receivingAgent: agentName, taskType: 'Lookup', timestamp: now, durationMs: 310 },
      { label: 'Preparing response', status: 'completed', agent: agentName, receivingAgent: 'User', taskType: 'Formatting', timestamp: now, durationMs: 90 },
    ];

    // =========================================================================
    // HOSPITAL AI AGENT (System A: NovaCare Hospital)
    // =========================================================================
    if (request.role === 'hospital') {
      const patient = findPatientFromRequest(request);
      const selectedPatient = patient ?? mockStore.patients[0]; // fallback to PAT1001 Aarav Kumar

      // Bulk verification intent
      if (msg.includes('bulk') || msg.includes('10 patient') || msg.includes('all selected')) {
        const batch = mockStore.bulkBatches[0];
        return {
          conversation_id: request.conversation_id,
          request_id: batch.requestId,
          message: `Demo Mode: Bulk verification batch ${batch.requestId} returned structured results for ${batch.totalRecords} patients. Open Bulk Verification to upload CSVs, inspect failures, or export CSV results.`,
          agent: 'Hospital AI Agent',
          response_type: 'verification_results',
          data: {
            request_id: batch.requestId,
            total_records: batch.totalRecords,
            verified_count: batch.verifiedCount,
            additional_info_count: batch.additionalInfoCount,
            ineligible_count: batch.ineligibleCount,
            rows: batch.results.slice(0, 6).map((r) => ({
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
          activity_steps: buildHospitalA2ASteps(batch.requestId, 'Checking 10 patient policies (A2A)'),
          timestamp: now,
          is_simulated: true,
        };
      }

      // Pending insurance requests
      if (msg.includes('pending') && msg.includes('request')) {
        const pending = mockStore.hospitalRequests.filter(
          (r) => !['Approved', 'Rejected', 'Completed'].includes(r.requestStatus),
        );
        return {
          conversation_id: request.conversation_id,
          request_id: 'REQ-LIST',
          message: `Demo Mode: Found ${pending.length} pending insurance request(s) from NovaCare Hospital awaiting review or additional documents.`,
          agent: 'Hospital AI Agent',
          response_type: 'pending_requests',
          data: {
            requests: pending.slice(0, 6).map((r) => ({
              request_id: r.requestId,
              patient_id: r.patientId,
              patient_name: r.patientName,
              policy_number: r.policyNumber,
              request_type: r.requestType,
              status: r.requestStatus,
              estimated_cost: r.estimatedCost ?? 0,
            })),
          },
          actions: [
            { label: 'Open Cashless Requests', type: 'navigate', path: '/hospital/pre-authorization' },
            { label: 'View Communication Log', type: 'navigate', path: '/hospital/communication' },
          ],
          activity_steps: baseSteps('Hospital AI Agent', 'Fetching NovaCare Hospital request queue'),
          timestamp: now,
          is_simulated: true,
        };
      }

      // Verify hospital bill intent
      if (msg.includes('bill')) {
        const bill =
          mockStore.bills.find((b) => b.patientId === selectedPatient.id) ?? mockStore.bills[0];
        return {
          conversation_id: request.conversation_id,
          request_id: bill.linkedRequestId ?? 'REQ-BILL',
          message: `Demo Mode: Here is the billing summary for ${bill.patientName} (${bill.patientId}). Note that estimated insurance coverage is indicative only — final approved coverage must come from the insurance company.`,
          agent: 'Hospital AI Agent',
          response_type: 'bill_summary',
          data: {
            bill_number: bill.billNumber,
            patient_id: bill.patientId,
            patient_name: bill.patientName,
            policy_number: bill.policyNumber,
            treatment: bill.treatmentDescription,
            total_amount: bill.totalAmount,
            estimated_insurance_coverage: bill.estimatedInsuranceCoverage,
            estimated_patient_payable: bill.estimatedPatientPayable,
            approved_insurance_coverage: bill.approvedInsuranceCoverage,
            claim_status: bill.claimStatus,
          },
          actions: [
            { label: 'View Bill', type: 'navigate', path: `/hospital/bills?patientId=${bill.patientId}` },
            { label: 'View Patient', type: 'navigate', path: `/hospital/patients/${bill.patientId}` },
            {
              label: 'Submit Claim',
              type: 'submit_claim',
              payload: { patientId: bill.patientId, billNumber: bill.billNumber },
            },
          ],
          activity_steps: buildHospitalA2ASteps(
            bill.linkedRequestId ?? 'REQ-BILL',
            'Cross-checking bill items with policy limits',
          ),
          timestamp: now,
          is_simulated: true,
        };
      }

      // Submit cashless treatment request
      if (msg.includes('submit') && msg.includes('cashless')) {
        const bill = mockStore.bills.find((b) => b.patientId === selectedPatient.id);
        return {
          conversation_id: request.conversation_id,
          message: `Ready to submit a simulated Cashless Treatment Request to MediSure AI for ${selectedPatient.name} (${selectedPatient.id})? Please confirm below. The request will appear inside the Insurance Company's Hospital Requests dashboard.`,
          agent: 'Hospital AI Agent',
          response_type: 'confirmation_required',
          data: {
            title: 'Confirm Cashless Treatment Request',
            action_kind: 'cashless_request',
            patient_id: selectedPatient.id,
            patient_name: selectedPatient.name,
            policy_number: selectedPatient.policyNumber,
            claim_type: 'Cashless Pre-Authorization',
            hospital_name: selectedPatient.hospitalName,
            estimated_amount: bill?.totalAmount ?? 75000,
            treatment: selectedPatient.treatment,
            bill_number: bill?.billNumber,
          },
          actions: [
            { label: 'Confirm Cashless Request', type: 'confirm' },
            { label: 'Open Cashless Form', type: 'navigate', path: `/hospital/pre-authorization?patientId=${selectedPatient.id}` },
            { label: 'Cancel', type: 'cancel' },
          ],
          activity_steps: baseSteps('Hospital AI Agent', 'Preparing cashless pre-auth request packet'),
          timestamp: now,
          is_simulated: true,
        };
      }

      // Claim status lookup
      if (msg.includes('claim')) {
        const claimMatch = request.message.match(/\b(CLM[-A-Z0-9]+)\b/i);
        const claim =
          (claimMatch &&
            mockStore.claims.find(
              (c) => c.claimNumber.toUpperCase() === claimMatch[1].toUpperCase(),
            )) ||
          mockStore.claims.find((c) => c.customerName === selectedPatient.name) ||
          mockStore.claims[0];
        return {
          conversation_id: request.conversation_id,
          request_id: claim.claimNumber,
          message: `Demo Mode: Retrieved the latest status for claim ${claim.claimNumber} via Insurance AI Agent.`,
          agent: 'Hospital AI Agent',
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
            { label: 'Track Claims', type: 'navigate', path: '/hospital/claims' },
            { label: 'View Patient', type: 'navigate', path: `/hospital/patients/${selectedPatient.id}` },
          ],
          activity_steps: buildHospitalA2ASteps(claim.claimNumber, 'Checking claim processing status'),
          timestamp: now,
          is_simulated: true,
        };
      }

      // Core Insurance Eligibility / Coverage / Cashless Verification workflow
      if (
        msg.includes('verify') ||
        msg.includes('eligib') ||
        msg.includes('coverage') ||
        msg.includes('remaining') ||
        msg.includes('cashless') ||
        msg.includes('policy') ||
        Boolean(patient)
      ) {
        const target = selectedPatient;
        const policy = mockStore.policies.find(
          (p) => p.policyNumber.toUpperCase() === target.policyNumber.toUpperCase(),
        );
        const reqId = generateNextId(
          'REQ',
          mockStore.hospitalRequests.map((r) => r.requestId),
          1001,
        );
        const bill = mockStore.bills.find((b) => b.patientId === target.id);

        const isFound = Boolean(policy);
        const isExpired = policy?.status === 'Expired' || policy?.status === 'Lapsed';
        const isPendingRenewal = policy?.status === 'Pending Renewal';
        const cashlessEligible = Boolean(
          isFound && !isExpired && !isPendingRenewal && target.policyStatus === 'Active',
        );
        const verificationStatus = !isFound
          ? 'Policy Not Found'
          : isExpired
            ? 'Policy Expired'
            : isPendingRenewal
              ? 'Manual Review Required'
              : target.verificationStatus === 'Manual Review Required'
                ? 'Manual Review Required'
                : 'Successful';

        const totalCoverage = policy?.sumInsured ?? target.totalCoverage;
        const usedCoverage = policy?.usedCoverage ?? target.usedCoverage;
        const remainingCoverage = isExpired ? 0 : policy?.remainingCoverage ?? target.remainingCoverage;

        const eventStatus =
          verificationStatus === 'Successful'
            ? 'Completed'
            : verificationStatus === 'Manual Review Required'
              ? 'Manual Review Required'
              : 'Failed';

        // Create a real tracked request visible inside BOTH Hospital & Insurance workspaces!
        const newRequest = {
          id: `HREQ-${Date.now().toString().slice(-6)}`,
          requestId: reqId,
          hospitalId: target.hospitalId,
          hospitalName: target.hospitalName,
          patientId: target.id,
          patientName: target.name,
          policyNumber: target.policyNumber,
          insuranceCompany: target.insuranceCompany,
          requestType: 'Policy Verification' as const,
          treatmentDescription: target.treatment,
          estimatedCost: bill?.totalAmount ?? 75000,
          billNumber: bill?.billNumber,
          verificationReference: reqId,
          supportingDocuments: ['Hospital_Patient_Context.json'],
          submittedAt: now,
          updatedAt: now,
          agentStatus: eventStatus as 'Completed' | 'Manual Review Required' | 'Failed',
          requestStatus:
            verificationStatus === 'Successful'
              ? ('Completed' as const)
              : verificationStatus === 'Manual Review Required'
                ? ('Manual Review Required' as const)
                : ('Rejected' as const),
          autoProcessed: verificationStatus === 'Successful',
          requiresManualReview: verificationStatus === 'Manual Review Required',
          fraudRiskScore: verificationStatus === 'Manual Review Required' ? 48 : 12,
          agentSummary: `Policy ${target.policyNumber}: ${verificationStatus}. Remaining coverage ₹${remainingCoverage.toLocaleString('en-IN')}.`,
          events: buildVerificationEvents(
            reqId,
            eventStatus,
            `Policy ${policy?.status ?? 'Not Found'} • Remaining ₹${remainingCoverage.toLocaleString('en-IN')} • Cashless ${cashlessEligible ? 'Eligible' : 'Not Eligible'}`,
          ),
        };

        mockStore.hospitalRequests.unshift(newRequest);

        // Update patient's last verification metadata
        const pIdx = mockStore.patients.findIndex((p) => p.id === target.id);
        if (pIdx !== -1) {
          mockStore.patients[pIdx] = {
            ...mockStore.patients[pIdx],
            lastVerifiedAt: now,
            lastVerificationRef: reqId,
            verificationStatus:
              verificationStatus === 'Successful'
                ? 'Verified'
                : verificationStatus === 'Policy Expired'
                  ? 'Expired'
                  : verificationStatus === 'Policy Not Found'
                    ? 'Policy Not Found'
                    : 'Manual Review Required',
            totalCoverage,
            usedCoverage,
            remainingCoverage,
            cashlessEligible,
          };
        }

        mockStore.agentLogs.unshift({
          id: `LOG-${Date.now()}`,
          traceId: reqId,
          timestamp: now,
          sourceAgent: 'Hospital AI Agent',
          targetAgent: 'Insurance AI Agent',
          requestType: 'Insurance Eligibility Verification',
          portal: 'hospital',
          durationMs: 805,
          toolStatus:
            verificationStatus === 'Successful'
              ? 'Success'
              : verificationStatus === 'Manual Review Required'
                ? 'Awaiting Human Approval'
                : 'Warning',
          summary: `${reqId}: Verified ${target.id} (${target.policyNumber}) → ${verificationStatus} (Demo Mode).`,
        });

        persistMockStore();

        return {
          conversation_id: request.conversation_id,
          request_id: reqId,
          message:
            verificationStatus === 'Successful'
              ? `Insurance verification completed (Demo Mode). The Hospital AI Agent received a verified response from MediSure AI's Insurance Agent for ${target.name} (${target.id}).`
              : `Verification finished with status "${verificationStatus}" (Demo Mode). Please review the details and follow recommended actions below.`,
          agent: 'Hospital AI Agent',
          response_type: 'patient_verification',
          data: {
            request_id: reqId,
            patient_id: target.id,
            patient_name: target.name,
            policy_number: target.policyNumber,
            insurance_company: target.insuranceCompany,
            policy_status: policy?.status ?? 'Not Found',
            total_coverage: totalCoverage,
            used_coverage: usedCoverage,
            remaining_coverage: remainingCoverage,
            cashless_eligibility: cashlessEligible ? 'Eligible' : 'Not Eligible',
            verification_status: verificationStatus,
            applicable_limit: policy?.category === 'Family Floater Insurance'
              ? 'Maternity sub-limit ₹75,000; Room limit Single AC'
              : 'Room rent up to ₹5,000/day; standard policy caps apply',
            bill_number: bill?.billNumber,
            policy_validity: policy ? `${policy.startDate} to ${policy.expiryDate}` : 'N/A',
            checked_at: now,
          },
          actions: [
            { label: 'View Policy Details', type: 'navigate', path: `/hospital/verification?patientId=${target.id}` },
            { label: 'View Patient', type: 'navigate', path: `/hospital/patients/${target.id}` },
            { label: 'View Bill', type: 'navigate', path: `/hospital/bills?patientId=${target.id}` },
            { label: 'Submit Cashless Request', type: 'submit_cashless', payload: { patientId: target.id } },
            { label: 'Submit Claim', type: 'submit_claim', payload: { patientId: target.id } },
            { label: 'Download Verification Report', type: 'download_report', payload: { requestId: reqId } },
          ],
          activity_steps: buildHospitalA2ASteps(
            reqId,
            'Checking policy, coverage & cashless eligibility',
            eventStatus === 'Completed' ? 'completed' : eventStatus === 'Manual Review Required' ? 'manual_review' : 'error',
          ),
          timestamp: now,
          is_simulated: true,
        };
      }

      return {
        conversation_id: request.conversation_id,
        message: `Demo Mode: I'm NovaCare Hospital's AI Agent${
          request.patient_context
            ? ` (active context: ${request.patient_context.patientName} • ${request.patient_context.patientId})`
            : ''
        }. Ask me to verify insurance eligibility, check remaining coverage, verify a hospital bill, submit a cashless request, check claim status, or run bulk verification.`,
        agent: 'Hospital AI Agent',
        response_type: 'text',
        activity_steps: baseSteps('Hospital AI Agent', 'Preparing guided options'),
        timestamp: now,
        is_simulated: true,
      };
    }

    // =========================================================================
    // INSURANCE AI ASSISTANT (System B: MediSure AI Insurance Company)
    // =========================================================================
    if (request.role === 'admin') {
      if (msg.includes('fraud') || msg.includes('high-risk') || msg.includes('flagged') || msg.includes('risk')) {
        const highRisk = mockStore.fraudAlerts.filter((a) => a.status !== 'Cleared');
        return {
          conversation_id: request.conversation_id,
          request_id: highRisk[0]?.alertId ?? 'FRD-SUMMARY',
          message: `Demo Mode: Found ${highRisk.length} active fraud alert(s). Alerts are generated for unusual tariff variance, duplicate billing codes, or claims exceeding remaining coverage. Human investigation is mandatory.`,
          agent: 'Fraud Detection Agent',
          response_type: 'fraud_summary',
          data: {
            alerts: highRisk.map((a) => ({
              alert_id: a.alertId,
              request_id: a.requestId,
              hospital_name: a.hospitalName,
              patient_name: a.patientName,
              risk_score: a.riskScore,
              severity: a.severity,
              reason: a.reasons[0],
              status: a.status,
              flagged_amount: a.flaggedAmount,
            })),
          },
          actions: [
            { label: 'Open Fraud Alerts', type: 'navigate', path: '/admin/fraud-alerts' },
            { label: 'Open Hospital Requests', type: 'navigate', path: '/admin/hospital-requests' },
          ],
          activity_steps: baseSteps('Fraud Detection Agent', 'Scanning active fraud risk signals'),
          timestamp: now,
          is_simulated: true,
        };
      }

      if (msg.includes('pending') || msg.includes('manual review') || msg.includes('hospital request') || msg.includes('recent')) {
        const reqs = msg.includes('manual')
          ? mockStore.hospitalRequests.filter((r) => r.requiresManualReview || r.requestStatus === 'Manual Review Required')
          : msg.includes('recent')
            ? mockStore.hospitalRequests.slice(0, 6)
            : mockStore.hospitalRequests.filter((r) => !['Approved', 'Rejected', 'Completed'].includes(r.requestStatus));

        return {
          conversation_id: request.conversation_id,
          request_id: 'INS-REQ-QUEUE',
          message: `Demo Mode: Showing ${reqs.length} hospital request(s) from the Insurance Company queue.`,
          agent: 'Insurance AI Agent',
          response_type: 'pending_requests',
          data: {
            requests: reqs.slice(0, 6).map((r) => ({
              request_id: r.requestId,
              patient_id: r.patientId,
              patient_name: r.patientName,
              policy_number: r.policyNumber,
              request_type: r.requestType,
              status: r.requestStatus,
              estimated_cost: r.estimatedCost ?? 0,
            })),
          },
          actions: [
            { label: 'Review Hospital Requests', type: 'navigate', path: '/admin/hospital-requests' },
            { label: 'Open AI Activity Center', type: 'navigate', path: '/admin/agents' },
          ],
          activity_steps: baseSteps('Insurance AI Agent', 'Querying incoming hospital requests'),
          timestamp: now,
          is_simulated: true,
        };
      }

      if (msg.includes('summarize') || msg.includes('today') || msg.includes('claim')) {
        const pendingCount = mockStore.claims.filter((c) => !['Settlement Completed', 'Rejected'].includes(c.status)).length;
        const approvedCount = mockStore.claims.filter((c) => ['Approved', 'Settlement Completed'].includes(c.status)).length;
        const rejectedCount = mockStore.claims.filter((c) => c.status === 'Rejected').length;
        const reqPending = mockStore.hospitalRequests.filter((r) => r.requiresManualReview).length;

        return {
          conversation_id: request.conversation_id,
          message: `Demo Mode — Operational Claims Brief:\n• Total Claims in System: ${mockStore.claims.length}\n• Pending Review: ${pendingCount}\n• Approved / Settled: ${approvedCount}\n• Rejected: ${rejectedCount}\n• Hospital Requests Needing Human Review: ${reqPending}\n• Open Fraud Alerts: ${mockStore.fraudAlerts.filter((a) => a.status === 'Open' || a.status === 'Under Investigation').length}`,
          agent: 'Recommendation Agent',
          response_type: 'text',
          actions: [
            { label: 'Open Claims Workspace', type: 'navigate', path: '/admin/claims' },
            { label: 'Review Hospital Requests', type: 'navigate', path: '/admin/hospital-requests' },
          ],
          activity_steps: baseSteps('Recommendation Agent', 'Aggregating operational KPI summary'),
          timestamp: now,
          is_simulated: true,
        };
      }

      return {
        conversation_id: request.conversation_id,
        message: "Demo Mode: I'm MediSure AI's internal Insurance Assistant. Ask about pending hospital verification requests, today's claims summary, high-risk claims, manual review queues, or fraud flags.",
        agent: 'Insurance AI Agent',
        response_type: 'text',
        activity_steps: baseSteps('Insurance AI Agent', 'Preparing insurer workspace options'),
        timestamp: now,
        is_simulated: true,
      };
    }

    // =========================================================================
    // CUSTOMER & CORPORATE PORTALS (Preserved existing behavior)
    // =========================================================================
    if (msg.includes('policy') && (msg.includes('active') || msg.includes('status') || msg.includes('cover'))) {
      const policy = mockStore.policies.find((p) => p.policyNumber === 'MS-10021') ?? mockStore.policies[0];
      return {
        conversation_id: request.conversation_id,
        message: 'Here is the verified summary for your active health insurance policy:',
        agent: 'Policy Verification Agent',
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
        activity_steps: baseSteps('Policy Verification Agent', 'Checking policy information'),
        timestamp: now,
        is_simulated: true,
      };
    }

    if (msg.includes('premium') || msg.includes('calculate') || msg.includes('quote')) {
      return {
        conversation_id: request.conversation_id,
        message: 'Here is an illustrative mock quotation for a Family Floater (₹10,00,000 coverage). Final premiums are calculated strictly by the authorized pricing service, not by the AI assistant.',
        agent: 'Recommendation Agent',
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
        actions: [{ label: 'Open Premium Calculator', type: 'navigate', path: '/customer/calculator' }],
        activity_steps: baseSteps('Recommendation Agent', 'Calling mock pricing service'),
        timestamp: now,
        is_simulated: true,
      };
    }

    if (msg.includes('hospital') || msg.includes('network') || msg.includes('cashless')) {
      const hospitals = mockStore.hospitals.filter((h) => h.cashlessAvailable).slice(0, 3);
      return {
        conversation_id: request.conversation_id,
        message: 'These network hospitals currently support cashless pre-authorization workflows. Please note network status does not automatically guarantee coverage.',
        agent: 'Hospital AI Agent',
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
        actions: [{ label: 'Browse Hospital Directory', type: 'navigate', path: '/customer/hospitals' }],
        activity_steps: baseSteps('Hospital AI Agent', 'Querying network directory'),
        timestamp: now,
        is_simulated: true,
      };
    }

    if (msg.includes('submit') && msg.includes('claim')) {
      return {
        conversation_id: request.conversation_id,
        message: 'Ready to prepare your reimbursement claim request? Please review and confirm before sending to the mock claims workflow. The AI assistant cannot independently approve or reject claims.',
        agent: 'Claim Processing Agent',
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
        activity_steps: baseSteps('Claim Processing Agent', 'Preparing claim submission summary'),
        timestamp: now,
        is_simulated: true,
      };
    }

    if (msg.includes('claim')) {
      const claim = mockStore.claims[1] ?? mockStore.claims[0];
      return {
        conversation_id: request.conversation_id,
        message: 'Here is the latest status from the claims workflow:',
        agent: 'Claim Processing Agent',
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
        actions: [{ label: 'Track Claims', type: 'navigate', path: '/customer/claims' }],
        activity_steps: baseSteps('Claim Processing Agent', 'Checking claim status'),
        timestamp: now,
        is_simulated: true,
      };
    }

    if (msg.includes('accident')) {
      return {
        conversation_id: request.conversation_id,
        message: 'Your Accident Guard 360 policy (MS-10022) covers qualifying accidental injuries from Day 1 with zero waiting period. Accidental hospitalization is covered up to ₹2,50,000, alongside Permanent Total Disability (₹15,00,000) and Accidental Death Benefit (₹15,00,000).',
        agent: 'Policy Verification Agent',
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
        activity_steps: baseSteps('Policy Verification Agent', 'Reviewing accident policy terms'),
        timestamp: now,
        is_simulated: true,
      };
    }

    if (msg.includes('document')) {
      return {
        conversation_id: request.conversation_id,
        message: 'For cashless hospitalization pre-authorization, please keep these documents ready:\n\n• MediSure E-Health Card or Policy Number\n• Government-issued Photo ID of the patient\n• Treating doctor consultation note & admission advice\n• Diagnostic reports supporting hospitalization (ECG, MRI, lab reports)\n• Estimated treatment cost sheet signed by the hospital TPA desk',
        agent: 'Document Analysis Agent',
        response_type: 'text',
        actions: [{ label: 'Submit Claim', type: 'navigate', path: '/customer/claims' }],
        activity_steps: baseSteps('Document Analysis Agent', 'Retrieving document checklist'),
        timestamp: now,
        is_simulated: true,
      };
    }

    if (msg.includes('application')) {
      const app = mockStore.applications[0];
      return {
        conversation_id: request.conversation_id,
        message: 'Here is the status of your recent application record:',
        agent: 'Recommendation Agent',
        response_type: 'application_status',
        data: {
          reference_number: app.referenceNumber,
          plan_name: app.planName,
          status: app.status,
          submitted_date: app.submittedDate,
          coverage_amount: app.coverageAmount,
        },
        actions: [{ label: 'Explore Plans', type: 'navigate', path: '/customer/plans' }],
        activity_steps: baseSteps('Recommendation Agent', 'Fetching application status'),
        timestamp: now,
        is_simulated: true,
      };
    }

    return {
      conversation_id: request.conversation_id,
      message: `I'm connected as your MediSure AI assistant for the ${request.role} portal (Demo Mode). You can ask about policy coverage, claim status, premium estimates, cashless hospitals, or accident benefits.`,
      agent: 'Orchestrator Agent',
      response_type: 'text',
      activity_steps: baseSteps('Orchestrator Agent', 'Generating guided options'),
      timestamp: now,
      is_simulated: true,
    };
  },
};

export const agentService = {
  async getAgentStatuses(): Promise<AgentStatusCard[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AgentStatusCard[]>('/agents/status');
      return data;
    }
    await delay(200);
    return [...mockStore.agents];
  },

  async getActivityLogs(): Promise<AgentActivityLog[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AgentActivityLog[]>('/agents/activity');
      return data;
    }
    await delay(200);
    return [...mockStore.agentLogs];
  },

  async getAuditLogs(): Promise<AuditLog[]> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.get<AuditLog[]>('/admin/audit-logs');
      return data;
    }
    await delay(200);
    return [...mockStore.auditLogs];
  },
};
