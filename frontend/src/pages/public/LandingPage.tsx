import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  HeartPulse,
  Lock,
  Shield,
  ShieldAlert,
  Sparkles,
  Users,
  Briefcase,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FAQS, INSURANCE_PLANS, INITIAL_HOSPITALS } from '@/services/mocks/mockData';
import { formatINR } from '@/utils/currency';
import { cn } from '@/utils/cn';

const EcosystemIllustration: React.FC = () => (
  <div className="relative mx-auto w-full max-w-lg">
    <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-blue-500/15 via-teal-400/15 to-brand-navy/10 blur-2xl" />
    <div className="relative rounded-2xl border border-blue-100 bg-white p-6 shadow-card-hover">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-status-success" />
          <span className="text-xs font-bold text-brand-navy">Connected Multi-Agent Ecosystem</span>
        </div>
        <Badge variant="teal">Live Simulation</Badge>
      </div>

      {/* Connected SVG Diagram */}
      <div className="my-5 flex flex-col items-center gap-4">
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex-1 rounded-xl border border-blue-100 bg-blue-50/60 p-3 text-center">
            <Users className="mx-auto h-6 w-6 text-brand-blue" />
            <p className="mt-1.5 text-xs font-bold text-brand-navy">Policyholders</p>
            <p className="text-[10px] text-brand-muted">Policies & Claims</p>
          </div>
          <div className="flex-1 rounded-xl border border-teal-100 bg-teal-50/60 p-3 text-center">
            <Building2 className="mx-auto h-6 w-6 text-brand-teal" />
            <p className="mt-1.5 text-xs font-bold text-brand-navy">Hospitals</p>
            <p className="text-[10px] text-brand-muted">Bulk Verify & Pre-Auth</p>
          </div>
        </div>

        <div className="relative flex w-full items-center justify-center py-1">
          <div className="h-px w-full bg-gradient-to-r from-blue-200 via-teal-300 to-blue-200" />
          <div className="absolute flex items-center gap-2 rounded-full ai-gradient px-4 py-2 text-white shadow-md">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold">MediSure AI Orchestrator</span>
          </div>
        </div>

        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <Shield className="mx-auto h-6 w-6 text-brand-navy" />
            <p className="mt-1.5 text-xs font-bold text-brand-navy">Insurer Ops</p>
            <p className="text-[10px] text-brand-muted">Assessment & Audits</p>
          </div>
          <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
            <Briefcase className="mx-auto h-6 w-6 text-brand-blue" />
            <p className="mt-1.5 text-xs font-bold text-brand-navy">Corporate HR</p>
            <p className="text-[10px] text-brand-muted">Group Enrollment</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 p-3 border border-slate-100">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-brand-text">Latest A2A Demo Trace</span>
          <span className="font-mono text-brand-teal font-semibold">BLK-2026-091</span>
        </div>
        <p className="mt-1 text-[11px] text-brand-muted">
          10 hospital patient records submitted → Policy Agent checked → Consolidated eligibility report returned.
        </p>
      </div>
    </div>
  </div>
);

export const LandingPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const planCategories = [
    { icon: HeartPulse, title: 'Individual Health', desc: 'Focused inpatient hospitalization and day-care protection.' },
    { icon: Users, title: 'Family Floater', desc: 'One shared sum insured covering spouse, children, and parents.' },
    { icon: Activity, title: 'Senior Citizen', desc: 'Tailored coverage with domiciliary support and flexible care.' },
    { icon: ShieldAlert, title: 'Personal Accident', desc: 'Day-1 accidental injury, disability, and hospitalization cover.' },
    { icon: Briefcase, title: 'Corporate Group', desc: 'Scalable team benefits with privacy-safe HR analytics.' },
  ];

  const steps = [
    { num: '01', title: 'Discover & Estimate', desc: 'Compare plans and generate illustrative premium estimates using deterministic mock pricing.' },
    { num: '02', title: 'Verify Eligibility', desc: 'Hospitals verify single or bulk patients with insurer agents via structured A2A workflows.' },
    { num: '03', title: 'Pre-Authorize & Claim', desc: 'Track cashless pre-authorizations, reimbursement claims, and accident requests end to end.' },
    { num: '04', title: 'Authorized Settlement', desc: 'Insurance operations teams review documents and issue decisions through audited workflows.' },
  ];

  return (
    <div id="home">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-brand-border bg-gradient-to-b from-white via-[#F7FAFF] to-brand-surface">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div className="space-y-6">
            <Badge variant="teal" className="px-3 py-1">
              <Sparkles className="h-3 w-3" />
              Multi-Agent Health Insurance Platform
            </Badge>
            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-brand-navy sm:text-5xl">
              Health Insurance, <span className="text-brand-blue">Made Intelligent.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-brand-muted">
              Explore health insurance, manage policies, track claims and connect hospitals with
              insurers through one intelligent platform.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild size="lg" variant="default">
                <Link to="/login?role=customer">
                  Explore Insurance Plans
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="ai">
                <Link to="/login?role=customer&next=/customer/assistant">
                  <Sparkles className="h-4 w-4" />
                  Talk to AI Assistant
                </Link>
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-3 text-xs font-medium text-brand-muted">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-status-success" />
                4 Role-Based Portals
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-status-success" />
                Bulk Patient Verification
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-status-success" />
                FastAPI Ready Layer
              </span>
            </div>
          </div>

          <EcosystemIllustration />
        </div>
      </section>

      {/* Plan Categories */}
      <section id="plans" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">Coverage Options</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
              Insurance Plan Categories
            </h2>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/login?role=customer&next=/customer/plans">Compare All Plans</Link>
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {planCategories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Card key={cat.title} className="p-5 transition-all hover:shadow-card-hover hover:-translate-y-0.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-brand-text">{cat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-brand-muted">{cat.desc}</p>
              </Card>
            );
          })}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {INSURANCE_PLANS.slice(0, 3).map((plan) => (
            <Card key={plan.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <Badge variant="blue">{plan.category}</Badge>
                {plan.isFeatured && <Badge variant="teal">Popular</Badge>}
              </div>
              <h3 className="mt-3 text-base font-bold text-brand-navy">{plan.name}</h3>
              <p className="mt-1 text-xs text-brand-muted">{plan.tagline}</p>
              <div className="mt-4 rounded-xl bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                  Illustrative starting premium
                </p>
                <p className="mt-0.5 text-xl font-extrabold text-brand-navy">
                  {formatINR(plan.startingPremiumAnnual)}
                  <span className="text-xs font-medium text-brand-muted"> / year</span>
                </p>
              </div>
              <ul className="mt-4 flex-1 space-y-2 text-xs text-brand-text">
                {plan.keyBenefits.slice(0, 3).map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-success" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="navy" size="sm" className="mt-5 w-full">
                <Link to="/login?role=customer&next=/customer/plans">View & Apply</Link>
              </Button>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-brand-border bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">Platform Workflow</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
              How MediSure AI Connects Every Stakeholder
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.num} className="rounded-2xl border border-brand-border bg-brand-surface p-5">
                <span className="text-2xl font-extrabold text-brand-blue/30">{s.num}</span>
                <h3 className="mt-2 text-sm font-bold text-brand-navy">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-brand-muted">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cashless, AI & Hospital Network Highlights */}
      <section id="network" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6 ai-gradient text-white border-0">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
              <Sparkles className="h-5 w-5 text-teal-200" />
            </div>
            <h3 className="mt-4 text-xl font-extrabold">AI-Powered Insurance Assistance</h3>
            <p className="mt-2 text-xs leading-relaxed text-blue-100">
              Ask natural-language questions about policy coverage, claim status, accident terms, or
              hospital eligibility. Structured response cards show verified mock data with explicit
              human confirmation before any submission.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-white/10 p-3">
                <p className="font-bold">Hospital-to-Insurer A2A</p>
                <p className="mt-0.5 text-[11px] text-blue-100">Bulk verify 10+ patients in one trace</p>
              </div>
              <div className="rounded-xl bg-white/10 p-3">
                <p className="font-bold">Human-in-the-Loop</p>
                <p className="mt-0.5 text-[11px] text-blue-100">AI never decides claims alone</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">Sample Network</p>
                <h3 className="mt-1 text-xl font-extrabold text-brand-navy">
                  Cashless Hospitalization Network
                </h3>
              </div>
              <Building2 className="h-8 w-8 text-brand-blue/30" />
            </div>
            <p className="mt-2 text-xs text-brand-muted">
              Browse sample fictional network hospitals supporting pre-authorization workflows.
              Network status alone does not guarantee treatment coverage.
            </p>
            <div className="mt-4 space-y-2">
              {INITIAL_HOSPITALS.slice(0, 4).map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-brand-text">{h.name}</p>
                    <p className="text-[11px] text-brand-muted">
                      {h.city} • {h.specialities.slice(0, 2).join(', ')}
                    </p>
                  </div>
                  <Badge variant={h.networkStatus === 'Preferred' ? 'teal' : 'blue'}>
                    {h.networkStatus}
                  </Badge>
                </div>
              ))}
            </div>
            <Button asChild variant="outline" size="sm" className="mt-4">
              <Link to="/login?role=hospital&next=/hospital/bulk-verification">
                Try Hospital Bulk Verification
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Card>
        </div>

        {/* Claims Support & Security */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Card className="p-6 flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
              <FileCheck2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-brand-navy">Transparent Claims Support</h3>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                Clear 6-stage claim timelines for cashless hospitalization, reimbursements, and
                accidental injury claims — from submission and document queries through authorized settlement.
              </p>
            </div>
          </Card>
          <Card className="p-6 flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-brand-teal">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-brand-navy">Security & Privacy First</h3>
              <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                Role-separated views keep corporate HR analytics anonymized, omit sensitive medical
                data from agent logs, and keep LLM credentials strictly on the backend.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* FAQs */}
      <section className="border-t border-brand-border bg-white py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-teal">Help Centre</p>
            <h2 className="mt-1 text-2xl font-extrabold text-brand-navy">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <div
                key={faq.question}
                className="overflow-hidden rounded-xl border border-brand-border bg-brand-surface"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-brand-text"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 text-brand-muted transition-transform',
                      openFaq === idx && 'rotate-180',
                    )}
                  />
                </button>
                {openFaq === idx && (
                  <div className="border-t border-slate-200/70 bg-white px-5 py-3.5 text-xs leading-relaxed text-brand-muted">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
