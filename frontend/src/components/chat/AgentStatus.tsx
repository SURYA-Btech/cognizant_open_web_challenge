import React from 'react';
import { Bot, CheckCircle2, Loader2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface AgentStatusProps {
  query: string;
}

function getProcessingSteps(query: string): Array<{ agent: string; text: string }> {
  const q = query.toLowerCase();
  if (q.includes('compare') || q.includes(' vs ')) {
    return [
      { agent: 'System', text: 'Understanding your request...' },
      { agent: 'Coordinator Agent', text: 'Coordinator Agent is analyzing your question...' },
      { agent: 'Policy Comparison Agent', text: 'Comparison Agent is evaluating benefits & exclusions...' },
      { agent: 'Coordinator Agent', text: 'Preparing your structured comparison...' },
    ];
  }
  if (q.includes('claim') || q.includes('cashless') || q.includes('reimburse') || q.includes('accident')) {
    return [
      { agent: 'System', text: 'Understanding your request...' },
      { agent: 'Coordinator Agent', text: 'Coordinator Agent is identifying the claim workflow...' },
      { agent: 'Claims Assistance Agent', text: 'Claims Agent is compiling steps & checklist...' },
      { agent: 'Coordinator Agent', text: 'Preparing your response...' },
    ];
  }
  if (q.includes('premium') || q.includes('calculate') || q.includes('quote')) {
    return [
      { agent: 'System', text: 'Understanding your request...' },
      { agent: 'Coordinator Agent', text: 'Coordinator Agent is analyzing your inputs...' },
      { agent: 'Insurance Policy Agent', text: 'Policy Agent is matching suitable coverage tiers...' },
      { agent: 'Premium Calculation Agent', text: 'Premium Agent is calculating your estimated premium...' },
    ];
  }
  if (q.includes('existing') || q.includes('my policy') || q.includes('upload')) {
    return [
      { agent: 'System', text: 'Understanding your request...' },
      { agent: 'Coordinator Agent', text: 'Coordinator Agent is routing policy inspection...' },
      { agent: 'Insurance Policy Agent', text: 'Policy Agent is summarizing coverage & validity...' },
      { agent: 'Coverage Explanation Agent', text: 'Coverage Agent is simplifying exclusions & terms...' },
    ];
  }
  return [
    { agent: 'System', text: 'Understanding your request...' },
    { agent: 'Coordinator Agent', text: 'Coordinator Agent is analyzing your question...' },
    { agent: 'Specialized AI Agent', text: 'Collaborating on your insurance answer...' },
    { agent: 'Coordinator Agent', text: 'Preparing your response...' },
  ];
}

export const AgentStatus: React.FC<AgentStatusProps> = ({ query }) => {
  const steps = React.useMemo(() => getProcessingSteps(query), [query]);
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    setActiveIndex(0);
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 320);
    return () => window.clearInterval(interval);
  }, [steps]);

  const activeStep = steps[activeIndex];

  return (
    <div className="flex items-start gap-3 animate-fade-in">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ai-gradient-blue-teal text-white shadow-sm">
        <Bot className="h-4 w-4" />
      </div>

      <div className="w-full max-w-lg rounded-2xl rounded-tl-sm border border-blue-100 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-brand-navy">{activeStep.text}</span>
          </div>
          <div className="flex items-center gap-1" aria-hidden="true">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-blue animate-dot-1" />
            <span className="h-1.5 w-1.5 rounded-full bg-brand-teal animate-dot-2" />
            <span className="h-1.5 w-1.5 rounded-full bg-brand-navy animate-dot-3" />
          </div>
        </div>

        <ol className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
          {steps.map((step, idx) => {
            const done = idx < activeIndex;
            const current = idx === activeIndex;
            return (
              <li
                key={`${step.agent}-${idx}`}
                className={cn(
                  'flex items-center gap-2 text-[11px] transition-opacity duration-200',
                  done
                    ? 'text-emerald-700'
                    : current
                      ? 'font-semibold text-brand-blue'
                      : 'text-slate-400',
                )}
              >
                {done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                ) : current ? (
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-brand-blue" />
                ) : (
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300" />
                )}
                <span className="truncate">{step.agent}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
};
