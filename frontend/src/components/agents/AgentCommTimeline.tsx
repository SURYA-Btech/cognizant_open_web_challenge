import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  XCircle,
} from 'lucide-react';
import type { AgentActivityStep } from '@/types/agent';
import { Badge } from '@/components/ui/badge';

interface AgentCommTimelineProps {
  steps: AgentActivityStep[];
  requestId?: string;
  isSimulated?: boolean;
  defaultExpanded?: boolean;
}

export const AgentCommTimeline: React.FC<AgentCommTimelineProps> = ({
  steps,
  requestId,
  isSimulated = true,
  defaultExpanded = false,
}) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (!steps || steps.length === 0) return null;

  return (
    <div className="mb-3 rounded-xl border border-teal-200/70 bg-gradient-to-br from-slate-50 to-teal-50/40 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[11px] font-semibold text-[#0A4D68] hover:bg-teal-50/60 transition-colors"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-status-success shrink-0" />
          <span>Agent Communication Timeline ({steps.length} steps)</span>
          {requestId && (
            <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-brand-navy border border-slate-200">
              {requestId}
            </span>
          )}
          {isSimulated && (
            <Badge variant="warning" className="py-0 px-1.5 text-[9px]">
              Demo Mode
            </Badge>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] text-brand-muted shrink-0">
          {expanded ? 'Hide trace' : 'Expand trace'}
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
        </span>
      </button>

      {!expanded ? (
        <div className="flex flex-wrap gap-1.5 border-t border-teal-100/80 px-3 py-2">
          {steps.map((step, i) => (
            <span
              key={`${step.label}-${i}`}
              className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-brand-muted border border-slate-200"
            >
              {step.status === 'error' ? (
                <XCircle className="h-2.5 w-2.5 text-status-error" />
              ) : step.status === 'manual_review' ? (
                <AlertTriangle className="h-2.5 w-2.5 text-amber-500" />
              ) : step.status === 'active' ? (
                <Loader2 className="h-2.5 w-2.5 animate-spin text-brand-blue" />
              ) : (
                <CheckCircle2 className="h-2.5 w-2.5 text-status-success" />
              )}
              {step.label}
            </span>
          ))}
        </div>
      ) : (
        <div className="border-t border-teal-100 bg-white/80 p-3 space-y-2.5">
          {/* Compact Visual Flow Diagram */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-lg bg-slate-50 border border-slate-200/80 p-2 text-[10px] font-bold text-brand-navy">
            <span className="rounded bg-white px-2 py-1 border border-teal-200 text-teal-800">Nurse</span>
            <ArrowRight className="h-3 w-3 text-brand-teal" />
            <span className="rounded bg-teal-600 px-2 py-1 text-white">Hospital AI Agent</span>
            <ArrowRight className="h-3 w-3 text-brand-blue" />
            <span className="rounded bg-[#0A1F44] px-2 py-1 text-white">Insurance AI Agent</span>
            <ArrowRight className="h-3 w-3 text-brand-blue" />
            <span className="rounded bg-white px-2 py-1 border border-blue-200 text-brand-navy">Policy DB</span>
            <ArrowRight className="h-3 w-3 text-brand-teal" />
            <span className="rounded bg-emerald-50 px-2 py-1 border border-emerald-200 text-emerald-800">Result</span>
          </div>

          <div className="space-y-1.5">
            {steps.map((step, i) => (
              <div
                key={`${step.label}-${i}`}
                className="flex items-start justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 p-2 text-[11px]"
              >
                <div className="flex items-start gap-2 min-w-0">
                  {step.status === 'error' ? (
                    <XCircle className="h-3.5 w-3.5 shrink-0 text-status-error mt-0.5" />
                  ) : step.status === 'manual_review' ? (
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-500 mt-0.5" />
                  ) : step.status === 'pending' ? (
                    <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-status-success mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-brand-text">{step.label}</p>
                    {step.agent && (
                      <p className="text-[10px] text-teal-700 font-medium">
                        {step.agent}
                        {step.receivingAgent ? ` → ${step.receivingAgent}` : ''}
                        {step.taskType ? ` • ${step.taskType}` : ''}
                      </p>
                    )}
                    {step.summary && (
                      <p className="text-[10px] text-brand-muted mt-0.5">{step.summary}</p>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0 font-mono text-[10px] text-slate-400">
                  {step.durationMs !== undefined && <p>{step.durationMs}ms</p>}
                  {step.timestamp && (
                    <p>
                      {new Date(step.timestamp).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-brand-muted">
            Operational events only — no private LLM reasoning or credentials are exposed.
          </p>
        </div>
      )}
    </div>
  );
};
