import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  Calculator,
  FileText,
  GitCompare,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface HeroSectionProps {
  onExploreFeatures: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onExploreFeatures }) => {
  return (
    <section
      id="home"
      className="hero-mesh relative overflow-hidden border-b border-brand-border/80"
    >
      {/* Subtle geometric grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(16,36,58,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(16,36,58,0.04) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy Column */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-brand-navy shadow-sm">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-50 text-brand-blue">
                <Sparkles className="h-3 w-3" />
              </span>
              Multi-Agent AI Health Insurance Platform
              <span className="hidden rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-brand-teal sm:inline-block">
                No Login Required
              </span>
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-brand-navy sm:text-5xl lg:text-[3.35rem]">
              Healthcare Insurance,{' '}
              <span className="ai-text-gradient">Simplified by Intelligence.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-brand-muted sm:text-[17px]">
              Your intelligent health insurance companion. Explore policies, calculate premiums,
              understand coverage, compare insurance plans, and receive instant assistance through
              our AI-powered multi-agent system.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                asChild
                size="lg"
                className="ai-gradient-blue-teal border-0 px-6 text-white shadow-glow hover:opacity-95"
              >
                <Link to="/assistant">
                  <MessageSquare className="h-4 w-4" />
                  Start Chatting
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={onExploreFeatures}
                className="border-slate-300 bg-white/90 px-6 text-brand-navy hover:bg-white"
              >
                Explore Features
              </Button>
            </div>

            {/* Quiet trust strip */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-brand-muted">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-brand-teal" />
                6 Specialized AI Agents
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-brand-blue" />
                Instant Public Access
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-brand-navy" />
                Plain-Language Policy Answers
              </span>
            </div>
          </div>

          {/* Right Interactive AI Assistant Preview Visual */}
          <div className="relative lg:col-span-6">
            {/* Soft ambient glow behind illustration */}
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-blue-200/40 via-teal-100/40 to-transparent blur-2xl"
            />

            <div className="relative rounded-3xl border border-slate-200/90 bg-white/95 p-4 shadow-card-hover backdrop-blur sm:p-5">
              {/* Mock window top bar */}
              <div className="flex items-center justify-between border-b border-brand-border pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl ai-gradient-blue-teal text-white shadow-sm">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-brand-navy">MediSure AI Assistant</p>
                    <p className="flex items-center gap-1 text-[10px] font-medium text-brand-teal">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand-teal animate-pulse-soft" />
                      Multi-Agent Orchestrator Active
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-brand-muted">
                  Live Preview
                </span>
              </div>

              {/* Conversation preview */}
              <div className="mt-4 space-y-3">
                {/* User bubble */}
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-brand-navy px-4 py-2.5 text-xs leading-relaxed text-white shadow-sm">
                    Suggest a health insurance plan for a family of four and calculate the estimated
                    premium.
                  </div>
                </div>

                {/* Agent orchestration timeline pill */}
                <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-blue">
                    Behind the Scenes • Agent Handoff
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                    <span className="rounded-full bg-brand-navy px-2 py-0.5 text-white">
                      Coordinator
                    </span>
                    <span className="text-slate-400">→</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-brand-blue border border-blue-200">
                      Policy Agent
                    </span>
                    <span className="text-slate-400">→</span>
                    <span className="rounded-full bg-white px-2 py-0.5 text-brand-teal border border-teal-200">
                      Premium Agent
                    </span>
                    <span className="text-slate-400">→</span>
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700 border border-emerald-200">
                      Ready
                    </span>
                  </div>
                </div>

                {/* Assistant structured preview card */}
                <div className="rounded-2xl rounded-tl-sm border border-brand-border bg-white p-3.5 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-brand-teal">
                        Best Match (Demo)
                      </span>
                      <p className="mt-1 text-sm font-bold text-brand-navy">
                        Family Shield Plus • ₹10L Cover
                      </p>
                      <p className="text-[11px] text-brand-muted">
                        Single Private AC Room • 0% Co-pay • Day-1 Accident Cover
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-[10px] text-brand-muted">Est. Annual</p>
                      <p className="text-sm font-extrabold text-brand-blue">₹16,800</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-2.5">
                    <Link
                      to="/assistant?prompt=Suggest%20a%20health%20insurance%20policy%20for%20a%20family%20of%20four%20and%20calculate%20the%20estimated%20premium."
                      className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-brand-blue hover:bg-blue-100 transition-colors"
                    >
                      Try this prompt →
                    </Link>
                    <Link
                      to="/services/policy-comparison"
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-brand-navy hover:bg-slate-200 transition-colors"
                    >
                      Compare plans
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating mini badges */}
            <div className="pointer-events-none absolute -left-5 top-10 hidden rounded-2xl border border-brand-border bg-white px-3.5 py-2.5 shadow-card-hover xl:flex xl:items-center xl:gap-2.5 animate-float-slow">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-50 text-brand-teal">
                <Calculator className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-brand-navy">Smart Calculator</p>
                <p className="text-[10px] text-brand-muted">Instant breakdown</p>
              </div>
            </div>

            <div className="pointer-events-none absolute -bottom-5 -right-4 hidden rounded-2xl border border-brand-border bg-white px-3.5 py-2.5 shadow-card-hover xl:flex xl:items-center xl:gap-2.5 animate-float-delayed">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                <GitCompare className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-brand-navy">Policy Comparison</p>
                <p className="text-[10px] text-brand-muted">Diffs highlighted</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
