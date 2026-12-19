import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowRight,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  Database,
  Lock,
  Server,
  Shield,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { API_CONFIG } from '@/utils/constants';

export const LandingPage: React.FC = () => {
  return (
    <div id="home">
      {/* Hero Demo Entry Portal */}
      <section className="relative overflow-hidden border-b border-brand-border bg-gradient-to-b from-white via-[#F4F8FD] to-brand-surface">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-3xl text-center space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge variant="teal" className="px-3 py-1">
                <Sparkles className="h-3 w-3" />
                Multi-Agent AI Health Insurance Platform
              </Badge>
              <Badge variant={API_CONFIG.useMocks ? 'warning' : 'success'} className="px-3 py-1">
                {API_CONFIG.useMocks ? 'Demo Mode Active (Browser-Local Mock Data)' : 'Live Backend API Connected'}
              </Badge>
            </div>
            <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-brand-navy sm:text-5xl">
              MediSure AI – <span className="text-brand-blue">Connected Healthcare Insurance</span>
            </h1>
            <p className="text-base font-medium text-brand-muted sm:text-lg">
              Intelligent communication between hospital and insurance AI agents.
            </p>
            <p className="mx-auto max-w-2xl text-xs leading-relaxed text-brand-muted">
              This demonstration entry portal lets you launch two <strong>independent</strong>{' '}
              organization systems side by side. In production, NovaCare Hospital and MediSure AI
              run separate authentication systems and communicate strictly via backend APIs.
            </p>
          </div>

          {/* TWO PRIMARY WORKSPACE CARDS */}
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* System A: Hospital Workspace */}
            <Card className="group relative overflow-hidden border-2 border-teal-200/80 bg-white p-6 sm:p-8 shadow-card transition-all hover:shadow-card-hover hover:border-teal-400">
              <div className="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-gradient-to-bl from-teal-100/80 to-transparent" />
              <div className="relative space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white shadow-md">
                    <Building2 className="h-7 w-7" />
                  </div>
                  <Badge variant="teal" className="font-bold">System A • Primary Workspace</Badge>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                    NovaCare Hospital (Independent System)
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-[#0A4D68]">
                    Hospital Workspace
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                    Manage patients, hospital bills and insurance requests through your Hospital AI
                    Agent. Nurses verify eligibility without ever logging into the insurance portal.
                  </p>
                </div>

                <ul className="grid gap-2 text-xs text-brand-text sm:grid-cols-2">
                  {[
                    'Patient Registry (PAT1001 Aarav Kumar)',
                    'Hospital Billing & Line Items',
                    'Hospital AI Agent w/ Patient Context',
                    'Bulk Verification (CSV / 10+ Patients)',
                    'Cashless Pre-Auth Requests',
                    'Live Request Status Tracking',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <Button
                    asChild
                    size="lg"
                    className="flex-1 bg-gradient-to-r from-[#0A4D68] to-[#0D9488] text-white hover:opacity-95"
                  >
                    <Link to="/login?role=hospital">
                      Open Hospital Workspace
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="border-teal-200 text-[#0A4D68] hover:bg-teal-50">
                    <Link to="/login?role=hospital&next=/hospital/assistant?patientId=PAT1001">
                      <Sparkles className="h-4 w-4" />
                      Try AI Agent
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>

            {/* System B: Insurance Company Workspace */}
            <Card className="group relative overflow-hidden border-2 border-blue-200/80 bg-white p-6 sm:p-8 shadow-card transition-all hover:shadow-card-hover hover:border-brand-blue">
              <div className="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-gradient-to-bl from-blue-100/80 to-transparent" />
              <div className="relative space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0A1F44] to-[#2563EB] text-white shadow-md">
                    <Shield className="h-7 w-7" />
                  </div>
                  <Badge variant="navy" className="font-bold">System B • Primary Workspace</Badge>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-blue">
                    MediSure AI Insurance Co. (Independent System)
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold text-[#0A1F44]">
                    Insurance Company Workspace
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                    Manage policies, claims, hospital requests and insurance AI agents. Review
                    flagged cashless requests with human-in-the-loop oversight.
                  </p>
                </div>

                <ul className="grid gap-2 text-xs text-brand-text sm:grid-cols-2">
                  {[
                    'Incoming Hospital Requests Queue',
                    'Approve / Reject / Request Docs',
                    '7-Agent Activity Center',
                    'Fraud Detection & Risk Alerts',
                    'Insurance AI Operations Assistant',
                    'Enterprise Claims & Analytics',
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-blue" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <Button
                    asChild
                    size="lg"
                    className="flex-1 bg-gradient-to-r from-[#0A1F44] to-[#2563EB] text-white hover:opacity-95"
                  >
                    <Link to="/login?role=admin">
                      Open Insurance Workspace
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="border-blue-200 text-[#0A1F44] hover:bg-blue-50">
                    <Link to="/login?role=admin&next=/admin/hospital-requests">
                      Hospital Requests
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>
          </div>

          {/* Core Architecture Flow Strip */}
          <div
            id="how-it-works"
            className="mt-10 rounded-2xl border border-brand-border bg-white p-5 sm:p-6 shadow-card"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                  Core Innovation • Agent-to-Agent (A2A) Architecture
                </p>
                <h3 className="text-sm font-extrabold text-brand-navy">
                  How NovaCare Hospital & MediSure AI Communicate Behind the Scenes
                </h3>
              </div>
              <Badge variant="blue">Simulated via Shared Local Store in Demo Mode</Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-5 items-center text-center text-xs">
              <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3.5">
                <Building2 className="mx-auto h-5 w-5 text-teal-700" />
                <p className="mt-1.5 font-bold text-[#0A4D68]">Hospital Nurse</p>
                <p className="text-[10px] text-brand-muted">Selects PAT1001 & asks</p>
              </div>
              <div className="rounded-xl border border-teal-200 bg-white p-3.5">
                <Bot className="mx-auto h-5 w-5 text-brand-teal" />
                <p className="mt-1.5 font-bold text-brand-navy">Hospital AI Agent</p>
                <p className="text-[10px] text-brand-muted">Sends API request</p>
              </div>
              <div className="rounded-xl ai-gradient p-3.5 text-white shadow-sm">
                <ArrowLeftRight className="mx-auto h-5 w-5 text-teal-200" />
                <p className="mt-1.5 font-bold">Backend API Bridge</p>
                <p className="text-[10px] text-blue-100">FastAPI + Auth + Events</p>
              </div>
              <div className="rounded-xl border border-blue-200 bg-white p-3.5">
                <ShieldCheck className="mx-auto h-5 w-5 text-brand-blue" />
                <p className="mt-1.5 font-bold text-brand-navy">Insurance AI Agent</p>
                <p className="text-[10px] text-brand-muted">Policy, Limit & Fraud check</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <Database className="mx-auto h-5 w-5 text-brand-navy" />
                <p className="mt-1.5 font-bold text-brand-navy">Policy DB & Review</p>
                <p className="text-[10px] text-brand-muted">Returns result to nurse</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Secondary Optional Workspaces */}
      <section id="plans" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
            Additional Demonstration Portals
          </p>
          <h2 className="mt-1 text-xl font-extrabold text-brand-navy">
            Optional Secondary Workspaces
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 hover:shadow-card-hover transition-all">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                <User className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-brand-navy">Customer Portal</h3>
                  <Badge variant="default">Secondary</Badge>
                </div>
                <p className="mt-1 text-xs text-brand-muted">
                  View personal & family policies, calculate premium estimates, submit and track claims, and find network hospitals.
                </p>
              </div>
            </div>
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link to="/login?role=customer">
                Launch
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Card>

          <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 hover:shadow-card-hover transition-all">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-status-warning">
                <Briefcase className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-brand-navy">Corporate Portal</h3>
                  <Badge variant="default">Secondary</Badge>
                </div>
                <p className="mt-1 text-xs text-brand-muted">
                  Manage group policies, employee enrollment, dependents, and privacy-safe HR utilization analytics.
                </p>
              </div>
            </div>
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link to="/login?role=corporate">
                Launch
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </Card>
        </div>

        {/* Security & Architecture Notes */}
        <div id="network" className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs">
            <Server className="h-5 w-5 shrink-0 text-brand-blue mt-0.5" />
            <div>
              <p className="font-bold text-brand-navy">Zero Paid LLM Keys Required</p>
              <p className="mt-0.5 text-brand-muted">
                This frontend never calls LLMs directly and contains no API keys. Toggle{' '}
                <code>VITE_USE_MOCKS=false</code> once your teammates&apos; backend APIs are ready.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs">
            <Lock className="h-5 w-5 shrink-0 text-brand-teal mt-0.5" />
            <div>
              <p className="font-bold text-brand-navy">Browser-Local Demo Synchronization</p>
              <p className="mt-0.5 text-brand-muted">
                In Demo Mode, requests sync between Hospital and Insurance workspaces using shared{' '}
                <code>localStorage</code> inside this browser only. Separate computers require the backend database.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
