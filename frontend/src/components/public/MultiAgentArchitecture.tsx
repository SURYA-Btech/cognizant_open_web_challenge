import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  FileText,
  GitCompare,
  Network,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PUBLIC_AGENTS } from '@/services/public/publicPlansData';
import type { PublicAgentId } from '@/services/public/types';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui/button';

const AGENT_ICON_MAP: Record<PublicAgentId, React.ElementType> = {
  coordinator: Network,
  policy: FileText,
  premium: Calculator,
  comparison: GitCompare,
  claims: ShieldCheck,
  coverage: BookOpen,
};

const AGENT_COLOR_STYLES: Record<PublicAgentId, { ring: string; iconBg: string; badge: string }> = {
  coordinator: {
    ring: 'border-brand-navy/30 bg-brand-navy text-white',
    iconBg: 'bg-white/15 text-teal-300',
    badge: 'bg-teal-400/20 text-teal-200',
  },
  policy: {
    ring: 'border-blue-200 bg-white hover:border-brand-blue',
    iconBg: 'bg-blue-50 text-brand-blue',
    badge: 'bg-blue-50 text-brand-blue',
  },
  premium: {
    ring: 'border-teal-200 bg-white hover:border-brand-teal',
    iconBg: 'bg-teal-50 text-brand-teal',
    badge: 'bg-teal-50 text-brand-teal',
  },
  comparison: {
    ring: 'border-indigo-200 bg-white hover:border-indigo-400',
    iconBg: 'bg-indigo-50 text-indigo-600',
    badge: 'bg-indigo-50 text-indigo-600',
  },
  claims: {
    ring: 'border-emerald-200 bg-white hover:border-emerald-400',
    iconBg: 'bg-emerald-50 text-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700',
  },
  coverage: {
    ring: 'border-amber-200 bg-white hover:border-amber-400',
    iconBg: 'bg-amber-50 text-amber-600',
    badge: 'bg-amber-50 text-amber-700',
  },
};

export const MultiAgentArchitecture: React.FC = () => {
  const [selectedId, setSelectedId] = React.useState<PublicAgentId>('coordinator');
  const coordinator = PUBLIC_AGENTS.find((a) => a.id === 'coordinator')!;
  const specialists = PUBLIC_AGENTS.filter((a) => a.id !== 'coordinator');
  const selectedAgent = PUBLIC_AGENTS.find((a) => a.id === selectedId) ?? coordinator;
  const SelectedIcon = AGENT_ICON_MAP[selectedAgent.id];

  return (
    <section
      id="architecture"
      className="border-y border-brand-border bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-blue">
            <Network className="h-3.5 w-3.5" />
            Multi-Agent Architecture
          </span>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
            Powered by a Team of Specialized AI Agents.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-base">
            MediSure AI is more than a traditional chatbot. Behind one conversation, a central
            Coordinator delegates tasks across specialized insurance agents and synthesizes a clear
            answer.
          </p>
        </div>

        {/* Interactive Hub-and-Spoke Visual */}
        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            {/* Coordinator Hub */}
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => setSelectedId('coordinator')}
                className={cn(
                  'w-full max-w-sm rounded-2xl border-2 p-5 text-left shadow-card-hover transition-all',
                  AGENT_COLOR_STYLES.coordinator.ring,
                  selectedId === 'coordinator' && 'ring-4 ring-brand-blue/20',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
                        AGENT_COLOR_STYLES.coordinator.iconBg,
                      )}
                    >
                      <Network className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
                        Central Orchestrator
                      </p>
                      <h3 className="text-base font-extrabold text-white">{coordinator.name}</h3>
                    </div>
                  </div>
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-blue-100">
                    Routes Tasks
                  </span>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-blue-100/90">
                  {coordinator.description}
                </p>
              </button>

              {/* Connecting lines SVG */}
              <div className="hidden w-full max-w-xl sm:block" aria-hidden="true">
                <svg viewBox="0 0 600 44" className="h-11 w-full overflow-visible">
                  <line x1="300" y1="0" x2="300" y2="18" stroke="#94A3B8" strokeWidth="2" />
                  <line x1="60" y1="18" x2="540" y2="18" stroke="#CBD5E1" strokeWidth="2" />
                  {[60, 180, 300, 420, 540].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="18"
                      x2={x}
                      y2="44"
                      stroke="#2563EB"
                      strokeWidth="2"
                      strokeDasharray="4 4"
                      className="animate-dash-flow"
                    />
                  ))}
                </svg>
              </div>
              <div className="h-5 w-0.5 bg-slate-300 sm:hidden" />

              {/* 5 Specialist Agents */}
              <div className="grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {specialists.map((agent) => {
                  const Icon = AGENT_ICON_MAP[agent.id];
                  const styles = AGENT_COLOR_STYLES[agent.id];
                  const active = selectedId === agent.id;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => setSelectedId(agent.id)}
                      className={cn(
                        'flex flex-col items-start rounded-2xl border p-3.5 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5',
                        styles.ring,
                        active && 'ring-2 ring-brand-blue border-brand-blue shadow-card-hover',
                      )}
                    >
                      <div
                        className={cn(
                          'flex h-9 w-9 items-center justify-center rounded-xl',
                          styles.iconBg,
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <p className="mt-2.5 text-xs font-bold leading-snug text-brand-navy">
                        {agent.shortName}
                      </p>
                      <p className="mt-1 text-[10px] leading-snug text-brand-muted">
                        {agent.role}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Agent Inspector + Sample Collaboration Flow */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-card">
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    'flex h-11 w-11 items-center justify-center rounded-xl',
                    selectedAgent.id === 'coordinator'
                      ? 'bg-brand-navy text-teal-300'
                      : AGENT_COLOR_STYLES[selectedAgent.id].iconBg,
                  )}
                >
                  <SelectedIcon className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                    Selected Agent
                  </span>
                  <h3 className="text-base font-extrabold text-brand-navy">
                    {selectedAgent.name}
                  </h3>
                </div>
              </div>
              <p className="mt-3 text-xs font-semibold text-brand-blue">{selectedAgent.role}</p>
              <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                {selectedAgent.description}
              </p>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/80 to-teal-50/60 p-5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">
                Example Collaboration Workflow
              </p>
              <p className="mt-1 text-xs italic text-brand-muted">
                &ldquo;Suggest a health insurance policy for a family of four and calculate the
                estimated premium.&rdquo;
              </p>
              <ol className="mt-3 space-y-2 text-xs text-brand-navy">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-navy text-[9px] font-bold text-white">
                    1
                  </span>
                  <span>
                    <strong>Coordinator Agent</strong> parses family size (4) and dual intent.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-blue text-[9px] font-bold text-white">
                    2
                  </span>
                  <span>
                    <strong>Insurance Policy Agent</strong> shortlists suitable family floater
                    plans.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-teal text-[9px] font-bold text-white">
                    3
                  </span>
                  <span>
                    <strong>Premium Calculation Agent</strong> computes an illustrative breakdown.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[9px] font-bold text-white">
                    4
                  </span>
                  <span>
                    <strong>Coordinator Agent</strong> delivers one clear, structured response.
                  </span>
                </li>
              </ol>

              <Button asChild size="sm" variant="navy" className="mt-4">
                <Link to="/assistant?prompt=Suggest%20a%20health%20insurance%20policy%20for%20a%20family%20of%20four%20and%20calculate%20the%20estimated%20premium.">
                  Watch Agents Collaborate Live
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
