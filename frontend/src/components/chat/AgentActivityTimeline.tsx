import React from 'react';
import { ArrowRight, CheckCircle2, ChevronDown, ChevronUp, Network } from 'lucide-react';
import type { AgentTraceStep } from '@/services/public/types';
import { cn } from '@/utils/cn';

const AGENT_BADGE_COLORS: Record<AgentTraceStep['agentId'], string> = {
  coordinator: 'bg-brand-navy text-white',
  policy: 'bg-blue-50 text-brand-blue border border-blue-200',
  premium: 'bg-teal-50 text-brand-teal border border-teal-200',
  comparison: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  claims: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  coverage: 'bg-amber-50 text-amber-800 border border-amber-200',
};

interface AgentActivityTimelineProps {
  trace: AgentTraceStep[];
  defaultOpen?: boolean;
}

export const AgentActivityTimeline: React.FC<AgentActivityTimelineProps> = ({
  trace,
  defaultOpen = false,
}) => {
  const [open, setOpen] = React.useState(defaultOpen);
  if (!trace || trace.length === 0) return null;

  const totalMs = trace.reduce((sum, step) => sum + step.durationMs, 0);

  return (
    <div className="mt-3 rounded-xl border border-slate-200/90 bg-slate-50/70">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left text-[11px] font-semibold text-brand-navy transition-colors hover:bg-slate-100/70 rounded-xl"
      >
        <span className="inline-flex items-center gap-2">
          <Network className="h-3.5 w-3.5 text-brand-blue" />
          View AI Agent Activity
          <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-medium text-brand-muted border border-slate-200">
            {trace.length} step{trace.length > 1 ? 's' : ''} • {totalMs} ms
          </span>
        </span>
        {open ? (
          <ChevronUp className="h-3.5 w-3.5 text-brand-muted" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-brand-muted" />
        )}
      </button>

      {open && (
        <div className="border-t border-slate-200/80 px-3.5 py-3 animate-fade-in">
          <ol className="relative space-y-3 border-l border-slate-200 pl-4 ml-1.5">
            {trace.map((step) => (
              <li key={step.id} className="relative space-y-1">
                <span className="absolute -left-[22px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-2 ring-slate-50">
                  <CheckCircle2 className="h-2.5 w-2.5" />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-bold',
                        AGENT_BADGE_COLORS[step.agentId],
                      )}
                    >
                      {step.agentName}
                    </span>
                    {step.handoffTo && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-brand-muted">
                        <ArrowRight className="h-3 w-3 text-slate-400" />
                        Handoff to <strong className="text-brand-navy">{step.handoffTo}</strong>
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium text-emerald-700">
                    Completed • {step.durationMs}ms
                  </span>
                </div>
                <p className="text-xs font-medium text-brand-navy">{step.task}</p>
                <p className="text-[11px] text-brand-muted">{step.summary}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
};
