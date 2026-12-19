import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ClipboardCheck, Sparkles } from 'lucide-react';
import { ServicePageHeader } from '@/components/public/ServicePageHeader';
import { ClaimsChecklist } from '@/components/public/ClaimsChecklist';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  CASHLESS_CHECKLIST,
  CASHLESS_STEPS,
  REIMBURSEMENT_CHECKLIST,
  REIMBURSEMENT_STEPS,
} from '@/services/public/claimsGuidanceService';

export const PublicClaimsPage: React.FC = () => (
  <div className="min-h-screen bg-brand-surface pb-16">
    <ServicePageHeader
      icon={ClipboardCheck}
      eyebrow="Claims Assistance"
      title="Cashless & Reimbursement Claim Guide"
      description="Follow clear step-by-step instructions and interactive document checklists for both cashless hospital pre-authorization and reimbursement claims."
      badge="Educational Guidance"
      askPrompt="Guide me through a health insurance claim — compare cashless vs reimbursement steps and documents."
      askLabel="Ask Claims Agent"
    />

    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
      <Tabs defaultValue="cashless">
        <TabsList>
          <TabsTrigger value="cashless">Cashless Claim Flow</TabsTrigger>
          <TabsTrigger value="reimbursement">Reimbursement Claim Flow</TabsTrigger>
        </TabsList>

        <TabsContent value="cashless">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-card">
                <h2 className="text-base font-extrabold text-brand-navy">
                  How Cashless Claims Work
                </h2>
                <p className="mt-1 text-xs text-brand-muted">
                  Your insurer settles eligible hospital expenses directly with the network hospital.
                </p>

                <ol className="mt-5 space-y-3">
                  {CASHLESS_STEPS.map((step) => (
                    <li
                      key={step.step}
                      className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-brand-surface p-4"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-blue text-xs font-extrabold text-white">
                        {step.step}
                      </span>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-bold text-brand-navy">{step.title}</h3>
                          {step.timeline && (
                            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-teal">
                              {step.timeline}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 flex justify-end">
                  <Button asChild size="sm" variant="default">
                    <Link to="/assistant?prompt=Guide%20me%20through%20the%20cashless%20claim%20pre-authorization%20process%20and%20required%20documents.">
                      <Sparkles className="h-3.5 w-3.5" />
                      Ask AI About Cashless Claims
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ClaimsChecklist
                title="Cashless Document Checklist"
                items={CASHLESS_CHECKLIST}
                note="Bring both digital and physical copies of the Health E-Card and patient photo ID to speed up TPA desk pre-authorization."
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="reimbursement">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-card">
                <h2 className="text-base font-extrabold text-brand-navy">
                  How Reimbursement Claims Work
                </h2>
                <p className="mt-1 text-xs text-brand-muted">
                  Pay the hospital directly at discharge, then submit original bills and records to
                  claim eligible expenses back to your bank account.
                </p>

                <ol className="mt-5 space-y-3">
                  {REIMBURSEMENT_STEPS.map((step) => (
                    <li
                      key={step.step}
                      className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-brand-surface p-4"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-teal text-xs font-extrabold text-white">
                        {step.step}
                      </span>
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-bold text-brand-navy">{step.title}</h3>
                          {step.timeline && (
                            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-blue">
                              {step.timeline}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-brand-muted">
                          {step.description}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="mt-5 flex justify-end">
                  <Button asChild size="sm" variant="teal">
                    <Link to="/assistant?prompt=Guide%20me%20through%20filing%20a%20reimbursement%20health%20insurance%20claim%20step%20by%20step.">
                      <Sparkles className="h-3.5 w-3.5" />
                      Ask AI About Reimbursement
                    </Link>
                  </Button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ClaimsChecklist
                title="Reimbursement Document Checklist"
                items={REIMBURSEMENT_CHECKLIST}
                note="Keep scanned copies of every original bill, receipt, and discharge summary before mailing physical documents."
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="leading-relaxed">
          <strong>Important Disclaimer:</strong> Claim checklists and timelines shown here are for
          educational guidance. Final claim admissibility, payable amounts, and approval decisions
          are determined solely by your insurance provider based on policy terms, exclusions, and
          medical verification.
        </p>
      </div>
    </div>
  </div>
);
