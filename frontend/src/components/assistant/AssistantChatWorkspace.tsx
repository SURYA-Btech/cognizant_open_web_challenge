import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bot,
  Paperclip,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  User as UserIcon,
  X,
} from 'lucide-react';
import type { AssistantAction, ChatMessage, Conversation } from '@/types/agent';
import type { UserRole } from '@/types/auth';
import { assistantService } from '@/services/api/assistantService';
import { claimService } from '@/services/api/claimService';
import { patientService } from '@/services/api/patientService';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import { loadConversations, saveConversations } from '@/services/mocks/mockApi';
import { AssistantResponseCard } from './AssistantResponseCard';
import { AgentCommTimeline } from '@/components/agents/AgentCommTimeline';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/context/ToastContext';
import { useNotifications } from '@/context/NotificationContext';
import { csvDownload } from '@/utils/validation';
import { formatTimeAgo } from '@/utils/dates';
import { cn } from '@/utils/cn';

const WELCOME_BY_ROLE: Record<UserRole, string> = {
  hospital:
    "Hello! I'm NovaCare Hospital's AI Agent (Demo Mode). Select a patient context above and ask me to verify insurance eligibility, check remaining coverage, verify a bill, or submit a cashless request. I communicate with MediSure AI's Insurance Agent in the background.",
  admin:
    "Hello! I'm MediSure AI's internal Insurance Assistant (Demo Mode). Ask about pending hospital verification requests, today's claims summary, high-risk claims, manual review queues, or fraud flags.",
  customer:
    "Hello! I'm MediSure AI, your health insurance assistant. How can I help you today?",
  corporate:
    "Hello! I'm MediSure AI, your Corporate Benefits assistant. Ask about group policies, enrollments, or anonymized utilization.",
};

const SUGGESTIONS_BY_ROLE: Record<UserRole, string[]> = {
  hospital: [
    'Verify the insurance eligibility of this patient.',
    'Check the remaining coverage of this patient.',
    'Is this patient eligible for cashless treatment?',
    'Verify this hospital bill.',
    'Submit a cashless treatment request.',
    'Check the status of claim CLM1001.',
    'Show pending insurance requests.',
    'Verify insurance for all selected patients.',
  ],
  admin: [
    'Show pending hospital verification requests.',
    "Summarize today's claims.",
    'Show high-risk claims.',
    'Which hospital requests require manual review?',
    'Explain why this claim was flagged.',
    'Show recent policy verification activity.',
  ],
  customer: [
    'Is my policy active?',
    'What does my policy cover?',
    'Calculate a premium for my family.',
    'Which hospitals accept my insurance?',
    'Does my policy cover accident hospitalization?',
    'Check my claim status.',
    'Help me submit a claim.',
    'What documents are required for cashless treatment?',
  ],
  corporate: [
    'Is my policy active?',
    'Calculate a premium for my family.',
    'What documents are required for cashless treatment?',
    'Check my claim status.',
  ],
};

interface AssistantChatWorkspaceProps {
  role: UserRole;
  compact?: boolean;
  onNavigateDone?: () => void;
}

export const AssistantChatWorkspace: React.FC<AssistantChatWorkspaceProps> = ({
  role,
  compact = false,
  onNavigateDone,
}) => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { activePatientContext, setActivePatientContext } = useNotifications();
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const isHospital = role === 'hospital';
  const isInsurance = role === 'admin';

  const { data: patients = [] } = useQuery({
    queryKey: ['hospital-patients'],
    queryFn: () => patientService.getPatients(),
    enabled: isHospital,
  });

  // Sync ?patientId=... URL param into active patient context
  const urlPatientId = params.get('patientId');
  useEffect(() => {
    if (!isHospital || !urlPatientId || patients.length === 0) return;
    const match = patients.find((p) => p.id.toUpperCase() === urlPatientId.toUpperCase());
    if (match) {
      setActivePatientContext({
        patientId: match.id,
        patientName: match.name,
        policyNumber: match.policyNumber,
        hospitalId: match.hospitalId,
        hospitalName: match.hospitalName,
        insuranceCompany: match.insuranceCompany,
        treatment: match.treatment,
      });
    }
  }, [isHospital, urlPatientId, patients, setActivePatientContext]);

  const makeWelcomeMsg = (): ChatMessage => ({
    id: `welcome-${role}-${Date.now()}`,
    sender: 'assistant',
    text: WELCOME_BY_ROLE[role],
    timestamp: new Date().toISOString(),
    agent: isHospital ? 'Hospital AI Agent' : isInsurance ? 'Insurance AI Agent' : 'Orchestrator Agent',
    responseType: 'text',
    isSimulated: true,
  });

  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const stored = loadConversations(role);
    if (stored) return stored;
    return [
      {
        id: `CONV-${role.toUpperCase()}-001`,
        title: isHospital ? 'NovaCare Consult' : isInsurance ? 'Insurer Ops Brief' : 'Current Consultation',
        role,
        updatedAt: new Date().toISOString(),
        messages: [makeWelcomeMsg()],
      },
    ];
  });
  const [activeId, setActiveId] = useState(() => conversations[0]?.id ?? `CONV-${role.toUpperCase()}-001`);
  const [input, setInput] = useState('');
  const [attachedName, setAttachedName] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  // Persist chat history in demo mode
  useEffect(() => {
    saveConversations(role, conversations);
  }, [role, conversations]);

  const activeConv = conversations.find((c) => c.id === activeId) ?? conversations[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, isSending]);

  const updateActiveMessages = (
    updater: (msgs: ChatMessage[]) => ChatMessage[],
    newTitle?: string,
  ) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              title:
                newTitle &&
                (c.title === 'Current Consultation' ||
                  c.title === 'New Conversation' ||
                  c.title === 'NovaCare Consult' ||
                  c.title === 'Insurer Ops Brief')
                  ? newTitle
                  : c.title,
              updatedAt: new Date().toISOString(),
              messages: updater(c.messages),
            }
          : c,
      ),
    );
  };

  const handleNewConversation = () => {
    const id = `CONV-${Date.now().toString().slice(-5)}`;
    const conv: Conversation = {
      id,
      title: 'New Conversation',
      role,
      updatedAt: new Date().toISOString(),
      patientContext: activePatientContext ?? undefined,
      messages: [makeWelcomeMsg()],
    };
    setConversations((prev) => [conv, ...prev]);
    setActiveId(id);
  };

  const sendMessage = async (textOverride?: string) => {
    const raw = (textOverride ?? input).trim();
    if (!raw || isSending) return;

    const fullText = attachedName ? `${raw} [Attached: ${attachedName}]` : raw;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: fullText,
      timestamp: new Date().toISOString(),
    };

    updateActiveMessages((msgs) => [...msgs, userMsg], raw.slice(0, 32));
    setInput('');
    setAttachedName(null);
    setIsSending(true);

    try {
      const response = await assistantService.sendMessage({
        conversation_id: activeConv.id,
        message: raw,
        role,
        patient_context: isHospital ? activePatientContext ?? undefined : undefined,
      });
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: response.message,
        timestamp: response.timestamp,
        requestId: response.request_id,
        agent: response.agent,
        responseType: response.response_type,
        data: response.data,
        actions: response.actions,
        activitySteps: response.activity_steps,
        isSimulated: response.is_simulated ?? true,
      };
      updateActiveMessages((msgs) => [...msgs, aiMsg]);
      await queryClient.invalidateQueries({ queryKey: ['hospital-requests'] });
      await queryClient.invalidateQueries({ queryKey: ['hospital-patients'] });
      await queryClient.invalidateQueries({ queryKey: ['agent-logs'] });
    } catch (err) {
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: err instanceof Error ? err.message : 'Unable to reach assistant service.',
        timestamp: new Date().toISOString(),
        isError: true,
        actions: [{ label: 'Retry', type: 'retry', payload: { text: raw } }],
      };
      updateActiveMessages((msgs) => [...msgs, errMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleAction = async (action: AssistantAction, msgId: string) => {
    if (action.type === 'navigate' && action.path) {
      navigate(action.path);
      onNavigateDone?.();
      return;
    }
    if (action.type === 'retry' && action.payload?.text) {
      await sendMessage(String(action.payload.text));
      return;
    }
    if (action.type === 'download_report') {
      const msg = activeConv.messages.find((m) => m.id === msgId);
      const d = msg?.data;
      if (d) {
        csvDownload(`verification_${String(d.request_id || 'report')}.csv`, [
          {
            RequestID: String(d.request_id || ''),
            PatientID: String(d.patient_id || ''),
            PatientName: String(d.patient_name || ''),
            PolicyNumber: String(d.policy_number || ''),
            InsuranceCompany: String(d.insurance_company || ''),
            PolicyStatus: String(d.policy_status || ''),
            TotalCoverageINR: Number(d.total_coverage || 0),
            UsedCoverageINR: Number(d.used_coverage || 0),
            RemainingCoverageINR: Number(d.remaining_coverage || 0),
            CashlessEligibility: String(d.cashless_eligibility || ''),
            VerificationStatus: String(d.verification_status || ''),
            Mode: 'Demo Mode (Simulated)',
          },
        ]);
        toast({ title: 'Verification report downloaded', variant: 'success' });
      }
      return;
    }
    if (action.type === 'submit_cashless') {
      const patId = String(action.payload?.patientId || activePatientContext?.patientId || 'PAT1001');
      const pat = patients.find((p) => p.id === patId);
      const created = await hospitalRequestService.submitHospitalRequest({
        patientId: pat?.id ?? patId,
        patientName: pat?.name ?? 'Aarav Kumar',
        policyNumber: pat?.policyNumber ?? 'POL1001',
        requestType: 'Cashless Eligibility',
        treatmentDescription: pat?.treatment ?? 'Inpatient Treatment',
        estimatedCost: 75000,
        verificationReference: pat?.lastVerificationRef,
      });
      await queryClient.invalidateQueries({ queryKey: ['hospital-requests'] });
      toast({
        title: `Cashless Request ${created.requestId} sent!`,
        description: 'Now visible in Insurance Company → Hospital Requests (Demo Mode).',
        variant: 'success',
      });
      updateActiveMessages((msgs) => [
        ...msgs,
        {
          id: `sys-${Date.now()}`,
          sender: 'assistant',
          text: `Demo Mode: Cashless Treatment Request ${created.requestId} has been submitted for ${created.patientName} (${created.patientId}). It is now visible in MediSure AI Insurance Company's Hospital Requests dashboard for review.`,
          timestamp: new Date().toISOString(),
          requestId: created.requestId,
          agent: 'Hospital AI Agent',
          responseType: 'text',
          isSimulated: true,
          actions: [{ label: 'Track Cashless Requests', type: 'navigate', path: '/hospital/pre-authorization' }],
        },
      ]);
      return;
    }
    if (action.type === 'submit_claim') {
      const patId = String(action.payload?.patientId || activePatientContext?.patientId || 'PAT1001');
      const pat = patients.find((p) => p.id === patId);
      const billNo = action.payload?.billNumber ? String(action.payload.billNumber) : undefined;
      const created = await hospitalRequestService.submitHospitalRequest({
        patientId: pat?.id ?? patId,
        patientName: pat?.name ?? 'Aarav Kumar',
        policyNumber: pat?.policyNumber ?? 'POL1001',
        requestType: 'Claim Submission',
        treatmentDescription: pat?.treatment ?? 'Hospital Bill Claim',
        estimatedCost: 75000,
        billNumber: billNo,
      });
      await queryClient.invalidateQueries({ queryKey: ['hospital-requests'] });
      await queryClient.invalidateQueries({ queryKey: ['hospital-bills'] });
      toast({
        title: `Claim Request ${created.requestId} submitted`,
        description: 'Added to MediSure AI Insurance Company queue (Demo Mode).',
        variant: 'success',
      });
      return;
    }
    if (action.type === 'cancel') {
      updateActiveMessages((msgs) =>
        msgs.map((m) => (m.id === msgId ? { ...m, confirmedState: 'cancelled' } : m)),
      );
      return;
    }
    if (action.type === 'confirm') {
      const msg = activeConv.messages.find((m) => m.id === msgId);
      const isCashless = msg?.data?.action_kind === 'cashless_request';
      try {
        if (isCashless && msg?.data) {
          const created = await hospitalRequestService.submitHospitalRequest({
            patientId: String(msg.data.patient_id),
            patientName: String(msg.data.patient_name),
            policyNumber: String(msg.data.policy_number),
            requestType: 'Cashless Eligibility',
            treatmentDescription: String(msg.data.treatment || 'Cashless Admission'),
            estimatedCost: Number(msg.data.estimated_amount || 75000),
            billNumber: msg.data.bill_number ? String(msg.data.bill_number) : undefined,
          });
          await queryClient.invalidateQueries({ queryKey: ['hospital-requests'] });
          toast({
            title: `Cashless request ${created.requestId} sent`,
            description: 'Visible in MediSure AI Hospital Requests dashboard.',
            variant: 'success',
          });
        } else {
          const created = await claimService.submitClaim({
            policyNumber: 'MS-10021',
            hospitalId: 'HOSP-01',
            claimType: 'Reimbursement',
            treatmentCategory: 'Internal Medicine',
            claimAmount: 32500,
            admissionDate: new Date().toISOString().slice(0, 10),
            documents: ['Discharge_Summary.pdf', 'Itemized_Bill.pdf'],
            notes: 'Submitted via MediSure AI assistant confirmation card.',
          });
          toast({
            title: 'Claim submitted (mock workflow)',
            description: `Reference ${created.claimNumber} added to Claims history.`,
            variant: 'success',
          });
        }
        updateActiveMessages((msgs) =>
          msgs.map((m) => (m.id === msgId ? { ...m, confirmedState: 'confirmed' } : m)),
        );
      } catch {
        toast({ title: 'Submission failed', description: 'Please retry.', variant: 'error' });
      }
    }
  };

  const suggestions = SUGGESTIONS_BY_ROLE[role];

  return (
    <div
      className={cn(
        'flex overflow-hidden rounded-2xl border border-brand-border bg-white shadow-card',
        compact ? 'h-full flex-col border-0 shadow-none rounded-none' : 'h-[calc(100vh-11rem)] min-h-[580px]',
      )}
    >
      {!compact && (
        <aside className="hidden w-64 shrink-0 flex-col border-r border-brand-border bg-slate-50/80 md:flex">
          <div className="p-3">
            <Button
              onClick={handleNewConversation}
              className={cn(
                'w-full',
                isHospital ? 'bg-[#0A4D68] hover:bg-[#083D52] text-white' : '',
              )}
              size="sm"
              variant={isHospital ? 'default' : 'navy'}
            >
              <Plus className="h-4 w-4" />
              New Conversation
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
            <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
              Saved Chat History
            </p>
            {conversations.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveId(c.id)}
                className={cn(
                  'w-full rounded-lg px-3 py-2 text-left text-xs transition-colors',
                  c.id === activeConv.id
                    ? 'bg-white font-semibold text-brand-navy shadow-sm border border-brand-border'
                    : 'text-brand-muted hover:bg-slate-100 hover:text-brand-text',
                )}
              >
                <p className="truncate">{c.title}</p>
                <p className="mt-0.5 text-[10px] text-slate-400">{formatTimeAgo(c.updatedAt)}</p>
              </button>
            ))}
          </div>
          <div className="border-t border-brand-border p-3 text-[11px] text-brand-muted">
            <strong className="text-amber-700">Demo Mode:</strong> Simulated responses stored in browser{' '}
            <code>localStorage</code>. Real backend LLM keys stay strictly on the server.
          </div>
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Chat Header */}
        <div
          className={cn(
            'flex items-center justify-between gap-3 border-b border-brand-border px-4 py-3',
            isHospital ? 'bg-teal-50/70' : 'ai-gradient-subtle',
          )}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm',
                isHospital ? 'bg-gradient-to-br from-[#0A4D68] to-[#0D9488]' : 'ai-gradient',
              )}
            >
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-brand-navy">
                {isHospital
                  ? 'NovaCare Hospital AI Agent'
                  : isInsurance
                    ? 'MediSure Insurance AI Assistant'
                    : 'MediSure AI Assistant'}
              </h3>
              <p className="flex items-center gap-1.5 text-[11px] text-brand-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-status-success" />
                {isHospital
                  ? 'Communicates with MediSure AI Insurance Agent (Demo Mode)'
                  : isInsurance
                    ? 'Internal claims, fraud & review assistant (Demo Mode)'
                    : `Connected (${role} context) • Demo Mode`}
              </p>
            </div>
          </div>
          {compact && (
            <Button variant="outline" size="sm" onClick={handleNewConversation}>
              <Plus className="h-3.5 w-3.5" />
              New
            </Button>
          )}
        </div>

        {/* Selected Patient Context Card (Hospital Workspace Only) */}
        {isHospital && (
          <div className="border-b border-teal-200/80 bg-white px-4 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {activePatientContext ? (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant="teal" className="font-mono font-bold">
                    {activePatientContext.patientId}
                  </Badge>
                  <span className="font-bold text-[#0A4D68]">{activePatientContext.patientName}</span>
                  <span className="text-brand-muted font-mono">
                    Policy: {activePatientContext.policyNumber}
                  </span>
                  <span className="hidden sm:inline text-brand-muted">
                    • {activePatientContext.insuranceCompany}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActivePatientContext(null)}
                    className="ml-1 inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold text-status-error hover:bg-red-50"
                    title="Remove patient context"
                  >
                    <X className="h-3 w-3" />
                    Remove
                  </button>
                </div>
              ) : (
                <span className="text-[11px] text-brand-muted">
                  No patient selected — pick a patient so the Hospital AI Agent attaches context automatically.
                </span>
              )}

              <Select
                value={activePatientContext?.patientId ?? ''}
                onChange={(e) => {
                  const found = patients.find((p) => p.id === e.target.value);
                  if (found) {
                    setActivePatientContext({
                      patientId: found.id,
                      patientName: found.name,
                      policyNumber: found.policyNumber,
                      hospitalId: found.hospitalId,
                      hospitalName: found.hospitalName,
                      insuranceCompany: found.insuranceCompany,
                      treatment: found.treatment,
                    });
                  } else {
                    setActivePatientContext(null);
                  }
                }}
                className="h-8 w-56 text-[11px]"
                aria-label="Select patient context"
              >
                <option value="">Switch patient context...</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} — {p.name} ({p.policyNumber})
                  </option>
                ))}
              </Select>
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeConv.messages.map((m) => (
            <div
              key={m.id}
              className={cn(
                'flex gap-2.5 animate-fade-in',
                m.sender === 'user' ? 'justify-end' : 'justify-start',
              )}
            >
              {m.sender === 'assistant' && (
                <div
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white',
                    isHospital ? 'bg-gradient-to-br from-[#0A4D68] to-[#0D9488]' : 'ai-gradient',
                  )}
                >
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={cn(
                  'max-w-[88%] sm:max-w-[82%] rounded-2xl px-4 py-3 text-xs leading-relaxed',
                  m.sender === 'user'
                    ? isHospital
                      ? 'bg-[#0A4D68] text-white rounded-tr-sm'
                      : 'bg-brand-navy text-white rounded-tr-sm'
                    : m.isError
                      ? 'border border-red-200 bg-red-50 text-red-800 rounded-tl-sm'
                      : 'border border-brand-border bg-white text-brand-text rounded-tl-sm shadow-sm',
                )}
              >
                {m.sender === 'assistant' && m.agent && (
                  <div className="mb-1.5 flex flex-wrap items-center gap-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                      {m.agent}
                    </p>
                    {m.isSimulated && (
                      <Badge variant="warning" className="py-0 px-1.5 text-[9px]">
                        Demo Mode
                      </Badge>
                    )}
                  </div>
                )}

                {m.activitySteps && m.activitySteps.length > 0 && (
                  <AgentCommTimeline
                    steps={m.activitySteps}
                    requestId={m.requestId}
                    isSimulated={m.isSimulated}
                  />
                )}

                <p className="whitespace-pre-line">{m.text}</p>

                <AssistantResponseCard message={m} onAction={handleAction} />

                {m.responseType !== 'confirmation_required' &&
                  m.actions &&
                  m.actions.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.actions.map((action) => (
                        <Button
                          key={action.label}
                          size="sm"
                          variant={
                            action.type === 'retry'
                              ? 'destructive'
                              : action.type === 'submit_cashless'
                                ? 'teal'
                                : action.type === 'submit_claim'
                                  ? 'navy'
                                  : 'outline'
                          }
                          onClick={() => handleAction(action, m.id)}
                        >
                          {action.type === 'retry' && <RefreshCw className="h-3 w-3" />}
                          {action.label}
                        </Button>
                      ))}
                    </div>
                  )}

                <p
                  className={cn(
                    'mt-1.5 text-[10px]',
                    m.sender === 'user' ? 'text-blue-200 text-right' : 'text-slate-400',
                  )}
                >
                  {new Date(m.timestamp).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              {m.sender === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-brand-navy">
                  <UserIcon className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {isSending && (
            <div className="flex items-start gap-2.5 animate-fade-in">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl rounded-tl-sm border border-teal-200 bg-teal-50/40 px-4 py-3 text-xs text-[#0A4D68] shadow-sm space-y-1">
                <div className="flex items-center gap-2 font-semibold">
                  <span className="h-2 w-2 rounded-full bg-brand-teal animate-pulse" />
                  <span>
                    {isHospital
                      ? 'Hospital AI Agent connecting to Insurance AI Agent...'
                      : 'Insurance AI Agent querying operational records...'}
                  </span>
                </div>
                {isHospital && (
                  <p className="text-[10px] text-brand-muted">
                    Checking patient policy • validity • remaining coverage • cashless eligibility (Demo Mode)
                  </p>
                )}
              </div>
            </div>
          )}

          {activeConv.messages.length <= 1 && (
            <div className="pt-2">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
                Suggested Prompts
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-teal-200 bg-teal-50/50 px-3 py-1.5 text-left text-[11px] font-medium text-[#0A4D68] transition-colors hover:bg-teal-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="border-t border-brand-border bg-white p-3"
        >
          {attachedName && (
            <div className="mb-2 flex items-center justify-between rounded-lg bg-blue-50 px-3 py-1.5 text-[11px] text-brand-navy">
              <span>Attached: {attachedName}</span>
              <button type="button" onClick={() => setAttachedName(null)} className="font-bold">
                ×
              </button>
            </div>
          )}
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => setAttachedName(e.target.files?.[0]?.name ?? null)}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => fileRef.current?.click()}
              aria-label="Attach document"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isHospital
                  ? activePatientContext
                    ? `Ask Hospital AI Agent about ${activePatientContext.patientName} (${activePatientContext.patientId})...`
                    : 'e.g., Verify insurance eligibility for patient PAT1001...'
                  : 'Ask Insurance AI Assistant about pending requests, claims, or fraud alerts...'
              }
              className="flex-1 text-xs"
            />
            <Button
              type="submit"
              variant={isHospital ? 'teal' : 'ai'}
              disabled={isSending || !input.trim()}
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
