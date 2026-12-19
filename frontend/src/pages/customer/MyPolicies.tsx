import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  FileText,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePolicies } from '@/hooks/usePolicies';
import { policyService } from '@/services/api/policyService';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/context/NotificationContext';
import { useToast } from '@/context/ToastContext';
import { formatINR } from '@/utils/currency';
import { formatDate } from '@/utils/dates';
import { useQueryClient } from '@tanstack/react-query';

export const MyPolicies: React.FC = () => {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const queryClient = useQueryClient();
  const { setAssistantOpen } = useNotifications();
  const { toast } = useToast();

  const customerId = user?.customerId ?? 'CUST-101';
  const { data: policies = [], isLoading } = usePolicies(customerId);
  const [selectedNum, setSelectedNum] = useState(params.get('selected') || '');
  const [renewOpen, setRenewOpen] = useState(false);
  const [modOpen, setModOpen] = useState(false);

  if (isLoading) return <LoadingSkeleton />;

  const activePolicy =
    policies.find((p) => p.policyNumber === selectedNum) ?? policies[0];

  if (!activePolicy) {
    return <p className="text-sm text-brand-muted">No policies found.</p>;
  }

  const usedPct = Math.min(
    100,
    Math.round((activePolicy.usedCoverage / activePolicy.sumInsured) * 100),
  );

  const handleRenew = async () => {
    await policyService.requestRenewal(activePolicy.policyNumber);
    await queryClient.invalidateQueries({ queryKey: ['policies'] });
    setRenewOpen(false);
    toast({
      title: 'Renewal request submitted',
      description: `Policy ${activePolicy.policyNumber} marked as Pending Renewal (mock).`,
      variant: 'success',
    });
  };

  const handleDownload = (docName: string) => {
    toast({
      title: 'Demo download triggered',
      description: `Prepared sample document: ${docName}`,
      variant: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">My Policies</h2>
        <p className="text-xs text-brand-muted">
          Inspect policy details, covered family members, waiting periods, exclusions, and documents.
        </p>
      </div>

      {/* Policy Selector Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {policies.map((p) => {
          const isSelected = p.policyNumber === activePolicy.policyNumber;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedNum(p.policyNumber)}
              className={`rounded-xl border p-4 text-left transition-all ${
                isSelected
                  ? 'border-brand-blue bg-white shadow-card-hover ring-2 ring-brand-blue/15'
                  : 'border-brand-border bg-white/80 hover:bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-mono text-xs font-bold text-brand-navy">{p.policyNumber}</span>
                <StatusBadge status={p.status} />
              </div>
              <p className="mt-2 text-sm font-bold text-brand-text">{p.planName}</p>
              <p className="text-[11px] text-brand-muted">{p.category}</p>
              <div className="mt-3 flex justify-between text-xs">
                <span className="text-brand-muted">Sum Insured</span>
                <span className="font-bold text-brand-navy">{formatINR(p.sumInsured)}</span>
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-brand-muted">
                <span>Expires {formatDate(p.expiryDate)}</span>
                <span>{p.coveredMembers.length} member(s)</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Detailed Tabbed Policy View */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-xl text-brand-navy">{activePolicy.planName}</CardTitle>
              <StatusBadge status={activePolicy.status} />
            </div>
            <CardDescription className="mt-1">
              Policy #{activePolicy.policyNumber} • Holder: {activePolicy.holderName} • Valid{' '}
              {formatDate(activePolicy.startDate)} – {formatDate(activePolicy.expiryDate)}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleDownload(`Policy_Schedule_${activePolicy.policyNumber}.pdf`)}
            >
              <Download className="h-3.5 w-3.5" />
              Download Policy
            </Button>
            <Button size="sm" variant="navy" onClick={() => setRenewOpen(true)}>
              <RefreshCw className="h-3.5 w-3.5" />
              Request Renewal
            </Button>
            <Button size="sm" variant="outline" onClick={() => setModOpen(true)}>
              Request Modification
            </Button>
            <Button size="sm" variant="ai" onClick={() => setAssistantOpen(true)}>
              <Sparkles className="h-3.5 w-3.5" />
              Ask AI
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="members">Covered Members</TabsTrigger>
              <TabsTrigger value="benefits">Benefits & Exclusions</TabsTrigger>
              <TabsTrigger value="waiting">Waiting Periods</TabsTrigger>
              <TabsTrigger value="documents">Documents</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-[11px] text-brand-muted">Total Coverage</p>
                  <p className="mt-1 text-lg font-extrabold text-brand-navy">
                    {formatINR(activePolicy.sumInsured)}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-[11px] text-brand-muted">Used Coverage</p>
                  <p className="mt-1 text-lg font-extrabold text-brand-blue">
                    {formatINR(activePolicy.usedCoverage)}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-[11px] text-brand-muted">Remaining Coverage</p>
                  <p className="mt-1 text-lg font-extrabold text-brand-teal">
                    {formatINR(activePolicy.remainingCoverage)}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5">
                  <p className="text-[11px] text-brand-muted">Annual Premium</p>
                  <p className="mt-1 text-lg font-extrabold text-brand-text">
                    {formatINR(activePolicy.annualPremium)}
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-brand-muted">Sum Insured Utilization</span>
                  <span>{usedPct}% used</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-teal transition-all"
                    style={{ width: `${usedPct}%` }}
                  />
                </div>
              </div>

              {activePolicy.accidentCoverage && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                  <h4 className="flex items-center gap-2 text-sm font-bold text-amber-900">
                    <ShieldAlert className="h-4 w-4 text-status-warning" />
                    Personal Accident Specific Benefits
                  </h4>
                  <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-amber-800/80">Accidental Hospitalization</p>
                      <p className="font-bold text-amber-950">
                        {formatINR(activePolicy.accidentCoverage.accidentalHospitalization)}
                      </p>
                    </div>
                    <div>
                      <p className="text-amber-800/80">Permanent Total Disability</p>
                      <p className="font-bold text-amber-950">
                        {formatINR(activePolicy.accidentCoverage.permanentTotalDisability)}
                      </p>
                    </div>
                    <div>
                      <p className="text-amber-800/80">Permanent Partial Disability</p>
                      <p className="font-bold text-amber-950">
                        {activePolicy.accidentCoverage.permanentPartialDisability}
                      </p>
                    </div>
                    <div>
                      <p className="text-amber-800/80">Accidental Death Benefit</p>
                      <p className="font-bold text-amber-950">
                        {formatINR(activePolicy.accidentCoverage.accidentalDeathBenefit)}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="members">
              <div className="grid gap-3 sm:grid-cols-2">
                {activePolicy.coveredMembers.map((member) => (
                  <div
                    key={member}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-brand-blue">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-brand-text">{member}</p>
                      <p className="text-[11px] text-brand-muted">Active under {activePolicy.policyNumber}</p>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="benefits" className="grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/30 p-4">
                <h4 className="mb-2.5 text-sm font-bold text-brand-navy">Covered Benefits</h4>
                <ul className="space-y-2 text-xs">
                  {activePolicy.benefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-success" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-red-200/70 bg-red-50/30 p-4">
                <h4 className="mb-2.5 text-sm font-bold text-brand-navy">Key Exclusions</h4>
                <ul className="list-disc space-y-2 pl-5 text-xs text-brand-muted">
                  {activePolicy.exclusions.map((ex) => (
                    <li key={ex}>{ex}</li>
                  ))}
                </ul>
              </div>
            </TabsContent>

            <TabsContent value="waiting" className="space-y-2.5">
              {activePolicy.waitingPeriods.map((w) => (
                <div
                  key={w.condition}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
                >
                  <div>
                    <p className="font-bold text-brand-text">{w.condition}</p>
                    <p className="text-[11px] text-brand-muted">Clause duration: {w.period}</p>
                  </div>
                  <StatusBadge status={w.status === 'Served' ? 'Verified' : 'In Progress'} />
                </div>
              ))}
            </TabsContent>

            <TabsContent value="documents" className="space-y-2.5">
              {activePolicy.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-brand-navy">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-brand-text">{doc.name}</p>
                      <p className="text-[11px] text-brand-muted">
                        {doc.type} • {doc.size} • Issued {formatDate(doc.uploadedDate)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(doc.name)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </Button>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={renewOpen}
        onOpenChange={setRenewOpen}
        title={`Request Renewal for ${activePolicy.policyNumber}?`}
        description="This submits a renewal intent to the mock backend workflow. Final renewal pricing is confirmed by the insurer."
        confirmLabel="Confirm Renewal Request"
        confirmVariant="navy"
        onConfirm={handleRenew}
      />

      <ConfirmDialog
        open={modOpen}
        onOpenChange={setModOpen}
        title="Request Policy Modification"
        description="Describe the endorsement change (member addition, address update, nominee change)."
        confirmLabel="Submit Modification Request"
        requireReason
        onConfirm={(reason) => {
          setModOpen(false);
          toast({
            title: 'Modification request logged',
            description: `Mock ticket recorded: "${reason.slice(0, 60)}"`,
            variant: 'success',
          });
        }}
      />
    </div>
  );
};
