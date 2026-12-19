import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bot,
  CheckCircle2,
  Paperclip,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import type { AssistantAction, ChatMessage, Conversation } from '@/types/agent';
import type { UserRole } from '@/types/auth';
import { assistantService } from '@/services/api/assistantService';
import { claimService } from '@/services/api/claimService';
import { AssistantResponseCard } from './AssistantResponseCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/context/ToastContext';
import { formatTimeAgo } from '@/utils/dates';
import { cn } from '@/utils/cn';

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome-0',
  sender: 'assistant',
  text: "Hello! I'm MediSure AI, your health insurance assistant. How can I help you today?",
  timestamp: new Date().toISOString(),
  agent: 'orchestrator_agent',
  responseType: 'text',
};

const SUGGESTIONS_BY_ROLE: Record<UserRole, string[]> = {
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
  hospital: [
    'Verify the insurance eligibility of these 10 patients.',
    'Check my claim status.',
    'Which hospitals accept cashless treatment?',
    'What documents are required for cashless treatment?',
  ],
  admin: [
    'Check my claim status.',
    'Check application status.',
    'Is my policy active?',
    'Which hospitals accept cashless treatment?',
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
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const [conversations, setConversations] = useState<Conversation[]>([
    {
      id: `CONV-${role.toUpperCase()}-001`,
      title: 'Current Consultation',
      role,
      updatedAt: new Date().toISOString(),
      messages: [WELCOME_MESSAGE],
    },
  ]);
  const [activeId, setActiveId] = useState(`CONV-${role.toUpperCase()}-001`);
  const [input, setInput] = useState('');
  const [attachedName, setAttachedName] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const activeConv = conversations.find((c) => c.id === activeId) ?? conversations[0];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, isSending]);

  const updateActiveMessages = (updater: (msgs: ChatMessage[]) => ChatMessage[], newTitle?: string) => {
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? {
              ...c,
              title: newTitle && c.title === 'Current Consultation' ? newTitle : c.title,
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
      messages: [{ ...WELCOME_MESSAGE, id: `w-${Date.now()}`, timestamp: new Date().toISOString() }],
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
      });
      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: response.message,
        timestamp: response.timestamp,
        agent: response.agent,
        responseType: response.response_type,
        data: response.data,
        actions: response.actions,
        activitySteps: response.activity_steps,
      };
      updateActiveMessages((msgs) => [...msgs, aiMsg]);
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
    if (action.type === 'cancel') {
      updateActiveMessages((msgs) =>
        msgs.map((m) => (m.id === msgId ? { ...m, confirmedState: 'cancelled' } : m)),
      );
      return;
    }
    if (action.type === 'confirm') {
      try {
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
        updateActiveMessages((msgs) =>
          msgs.map((m) => (m.id === msgId ? { ...m, confirmedState: 'confirmed' } : m)),
        );
        toast({
          title: 'Claim submitted (mock workflow)',
          description: `Reference ${created.claimNumber} added to Claims history.`,
          variant: 'success',
        });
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
        compact ? 'h-full flex-col border-0 shadow-none rounded-none' : 'h-[calc(100vh-11rem)] min-h-[560px]',
      )}
    >
      {!compact && (
        <aside className="hidden w-64 shrink-0 flex-col border-r border-brand-border bg-slate-50/70 md:flex">
          <div className="p-3">
            <Button onClick={handleNewConversation} className="w-full" size="sm" variant="navy">
              <Plus className="h-4 w-4" />
              New Conversation
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1">
            <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
              Conversation History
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
            Demo mode • Responses come from mocked specialist agents. Final claim decisions require authorized workflows.
          </div>
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-brand-border px-4 py-3 ai-gradient-subtle">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl ai-gradient text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-brand-navy">MediSure AI Assistant</h3>
              <p className="flex items-center gap-1.5 text-[11px] text-brand-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-status-success" />
                Connected ({role} context) • Mock A2A Orchestrator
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
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ai-gradient text-white">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={cn(
                  'max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-xs leading-relaxed',
                  m.sender === 'user'
                    ? 'bg-brand-navy text-white rounded-tr-sm'
                    : m.isError
                      ? 'border border-red-200 bg-red-50 text-red-800 rounded-tl-sm'
                      : 'border border-brand-border bg-white text-brand-text rounded-tl-sm shadow-sm',
                )}
              >
                {m.sender === 'assistant' && m.agent && (
                  <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                    {m.agent.replace(/_/g, ' ')}
                  </p>
                )}
                {m.activitySteps && m.activitySteps.length > 0 && (
                  <div className="mb-2.5 flex flex-wrap gap-1.5 rounded-lg bg-slate-50 p-2 border border-slate-100">
                    {m.activitySteps.map((step, i) => (
                      <span
                        key={`${step.label}-${i}`}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-brand-muted border border-slate-200"
                      >
                        <CheckCircle2 className="h-2.5 w-2.5 text-status-success" />
                        {step.label}
                      </span>
                    ))}
                  </div>
                )}
                <p className="whitespace-pre-line">{m.text}</p>

                <AssistantResponseCard message={m} onAction={handleAction} />

                {m.responseType !== 'confirmation_required' &&
                  m.actions &&
                  m.actions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {m.actions.map((action) => (
                        <Button
                          key={action.label}
                          size="sm"
                          variant={action.type === 'retry' ? 'destructive' : 'outline'}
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
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ai-gradient text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl rounded-tl-sm border border-brand-border bg-white px-4 py-3 text-xs text-brand-muted shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-brand-teal animate-pulse" />
                  <span>Routing request to specialist agent...</span>
                </div>
              </div>
            </div>
          )}

          {activeConv.messages.length <= 1 && (
            <div className="pt-2">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
                Suggested Questions
              </p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendMessage(q)}
                    className="rounded-full border border-blue-200 bg-blue-50/50 px-3 py-1.5 text-left text-[11px] font-medium text-brand-navy transition-colors hover:bg-blue-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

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
              placeholder="Ask MediSure AI about policies, claims, premiums, or hospitals..."
              className="flex-1 text-xs"
            />
            <Button type="submit" variant="ai" disabled={isSending || !input.trim()}>
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
