import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Ambulance, CheckCircle2, ShieldAlert, Sparkles } from 'lucide-react';
import { ServicePageHeader } from '@/components/public/ServicePageHeader';
import { ClaimsChecklist } from '@/components/public/ClaimsChecklist';
import { Button } from '@/components/ui/button';
import { ACCIDENT_GUIDANCE } from '@/services/public/claimsGuidanceService';

const ACCIDENT_CHECKLIST_ITEMS = ACCIDENT_GUIDANCE.checklist.map((label, idx) => ({
  id: `acc-${idx}`,
  label,
  required: idx !== 1,
  hint:
    idx === 1
      ? 'Mandatory for road traffic accidents or third-party incidents'
      : 'Keep original signed/stamped hospital records',
}));

export const AccidentAssistancePage: React.FC = () => (
  <div className="min-h-screen bg-brand-surface pb-16">
    <ServicePageHeader
      icon={Ambulance}
      eyebrow="Accident Assistance"
      title="Accident Hospitalization & Claim Guidance"
      description="Clear steps for emergency care, Day-1 accidental coverage conditions, medico-legal documentation, and initiating an accident-related health insurance claim."
      badge="Emergency Guidance"
      askPrompt="What should I do for an accident-related hospitalization, emergency coverage, and insurance claim?"
      askLabel="Ask Accident Guidance AI"
    />

    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
      {/* Emergency-first banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50/80 p-4 text-xs text-red-950">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <div>
          <p className="font-bold">Medical Emergency Always Comes First</p>
          <p className="mt-0.5 leading-relaxed text-red-900">
            In a life-threatening emergency, prioritize immediate medical stabilization at the
            nearest hospital. Most insurers waive the 30-day initial waiting period for genuine
            accidents and allow emergency intimation within 24 hours of admission.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {/* Immediate Steps */}
          <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-card">
            <h2 className="text-base font-extrabold text-brand-navy">
              Immediate Steps After an Accident
            </h2>
            <ol className="mt-4 space-y-3">
              {ACCIDENT_GUIDANCE.immediateSteps.map((step, idx) => (
                <li
                  key={step.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-brand-surface p-4"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-navy text-xs font-extrabold text-white">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-brand-navy">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Relevant policy conditions */}
          <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-card">
            <h2 className="text-base font-extrabold text-brand-navy">
              Key Coverage Conditions &amp; Policy Rules
            </h2>
            <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-brand-text">
              {ACCIDENT_GUIDANCE.coverageNotes.map((note) => (
                <li key={note} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <ClaimsChecklist
            title="Accident Claim Documentation Checklist"
            items={ACCIDENT_CHECKLIST_ITEMS}
            note="For orthopedic surgeries, preserve implant stickers and original vendor invoices — insurers frequently require them for claim settlement."
          />

          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5 space-y-3">
            <h3 className="text-sm font-extrabold text-brand-navy">
              Need Specific Guidance?
            </h3>
            <p className="text-xs leading-relaxed text-brand-muted">
              Ask our Claims Assistance Agent about ambulance coverage caps, Personal Accident
              riders, or handling an MLC/FIR during hospitalization.
            </p>
            <Button asChild size="sm" className="ai-gradient-blue-teal w-full border-0 text-white">
              <Link to="/assistant?prompt=Does%20health%20insurance%20cover%20road%20accident%20hospitalization%20from%20Day%201%20and%20what%20documents%20are%20required%3F">
                <Sparkles className="h-3.5 w-3.5" />
                Ask AI About Accident Coverage
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-900">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          Final accident claim eligibility, ambulance sub-limits, and payout approvals are always
          governed by the insurer&apos;s policy wording and medical verification.
        </p>
      </div>
    </div>
  </div>
);
