import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  FileSearch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ServicePageHeader } from '@/components/public/ServicePageHeader';
import { DocumentUploader } from '@/components/public/DocumentUploader';
import { LoadingIndicator } from '@/components/shared/FeedbackStates';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { documentService, SAMPLE_EXTRACTED_POLICY } from '@/services/public/documentService';
import type { ExtractedPolicyDetails } from '@/services/public/types';
import { formatINR } from '@/utils/currency';

export const PolicyDetailsPage: React.FC = () => {
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [policyNumber, setPolicyNumber] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [extracted, setExtracted] = React.useState<ExtractedPolicyDetails>(SAMPLE_EXTRACTED_POLICY);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await documentService.analyzePolicyDocument(selectedFile, policyNumber);
      setExtracted(result);
    } finally {
      setLoading(false);
    }
  };

  const utilizationPct =
    extracted.sumInsured > 0
      ? Math.round((extracted.remainingBalance / extracted.sumInsured) * 100)
      : 0;

  return (
    <div className="min-h-screen bg-brand-surface pb-16">
      <ServicePageHeader
        icon={FileSearch}
        eyebrow="Existing Policy Explanation"
        title="Understand Your Existing Policy"
        description="Enter a policy number or upload a policy schedule to inspect extracted coverage limits, validity dates, waiting periods, benefits, and exclusions."
        badge="Sample Extraction (Demo Mode)"
        askPrompt={`Explain my existing policy ${extracted.policyNumber} (${extracted.planName}) — validity, waiting periods, co-pay, and exclusions in simple language.`}
        askLabel="Ask AI About Policy"
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {/* Upload & lookup form */}
        <form
          onSubmit={handleAnalyze}
          className="rounded-3xl border border-brand-border bg-white p-6 shadow-card space-y-4"
        >
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Label className="mb-2 block">Upload Policy Document (Optional Demo)</Label>
              <DocumentUploader
                selectedFile={selectedFile}
                onFileSelect={setSelectedFile}
              />
            </div>

            <div className="flex flex-col justify-between space-y-4 lg:col-span-5">
              <div className="space-y-1.5">
                <Label htmlFor="pol-number">Or Enter Policy Number</Label>
                <Input
                  id="pol-number"
                  placeholder="e.g. MS-DEMO-2026-4819"
                  value={policyNumber}
                  onChange={(e) => setPolicyNumber(e.target.value)}
                />
                <p className="text-[11px] text-brand-muted">
                  In Demo Mode, any input returns clearly labelled sample extraction results without
                  uploading private documents.
                </p>
              </div>

              <Button type="submit" variant="navy" size="lg" disabled={loading} className="w-full">
                <FileSearch className="h-4 w-4" />
                {loading ? 'Extracting Policy Details...' : 'Analyze Policy Details'}
              </Button>
            </div>
          </div>
        </form>

        {/* Extracted Details */}
        {loading ? (
          <LoadingIndicator label="Policy Agent is extracting coverage, validity & waiting periods..." />
        ) : (
          <div className="space-y-5">
            {/* Summary banner */}
            <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-border pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="success">{extracted.status}</Badge>
                    <Badge variant="teal">{extracted.sourceLabel}</Badge>
                  </div>
                  <h2 className="mt-2 text-xl font-extrabold text-brand-navy">
                    {extracted.planName}
                  </h2>
                  <p className="text-xs text-brand-muted">
                    {extracted.insurer} • Policy No:{' '}
                    <span className="font-mono font-semibold text-brand-navy">
                      {extracted.policyNumber}
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl bg-brand-surface border border-brand-border px-4 py-3 text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                    Remaining Balance
                  </p>
                  <p className="text-2xl font-extrabold text-brand-blue">
                    {formatINR(extracted.remainingBalance, true)}
                  </p>
                  <p className="text-[11px] text-brand-muted">
                    of {formatINR(extracted.sumInsured, true)} ({utilizationPct}% available)
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl bg-brand-surface p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-muted">
                    <Calendar className="h-3.5 w-3.5 text-brand-blue" />
                    Policy Validity
                  </p>
                  <p className="mt-1 text-xs font-bold text-brand-navy">
                    {extracted.validFrom} → {extracted.validUntil}
                  </p>
                </div>
                <div className="rounded-xl bg-brand-surface p-3.5">
                  <p className="text-[11px] font-semibold text-brand-muted">Room Rent Limit</p>
                  <p className="mt-1 text-xs font-bold text-brand-navy">{extracted.roomRentLimit}</p>
                </div>
                <div className="rounded-xl bg-brand-surface p-3.5">
                  <p className="text-[11px] font-semibold text-brand-muted">Co-Payment</p>
                  <p className="mt-1 text-xs font-bold text-brand-navy">{extracted.copay}</p>
                </div>
                <div className="rounded-xl bg-brand-surface p-3.5">
                  <p className="text-[11px] font-semibold text-brand-muted">Deductible</p>
                  <p className="mt-1 text-xs font-bold text-brand-navy">{extracted.deductible}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold text-brand-navy">Covered Members:</span>
                {extracted.coveredMembers.map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-blue"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Waiting Periods, Benefits & Exclusions */}
            <div className="grid gap-5 lg:grid-cols-3">
              <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-card">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-brand-navy">
                  <Clock className="h-4 w-4 text-brand-blue" />
                  Waiting Periods
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {extracted.waitingPeriods.map((w) => (
                    <li
                      key={w.category}
                      className="rounded-xl border border-slate-100 bg-brand-surface p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-brand-navy">{w.duration}</span>
                        <Badge variant={w.status === 'Completed' ? 'success' : 'warning'}>
                          {w.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-[11px] text-brand-muted">{w.category}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-card">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-brand-navy">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Key Benefits
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-brand-text">
                  {extracted.keyBenefits.map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-card">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-brand-navy">
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                  Key Exclusions
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-brand-text">
                  {extracted.keyExclusions.map((ex) => (
                    <li key={ex} className="flex items-start gap-2">
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
              <div>
                <p className="text-sm font-bold text-brand-navy">Have a follow-up question about this policy?</p>
                <p className="text-xs text-brand-muted">
                  Ask our Coverage Explanation Agent to clarify waiting periods, room rent, or exclusions.
                </p>
              </div>
              <Button asChild className="ai-gradient-blue-teal border-0 text-white">
                <Link
                  to={`/assistant?prompt=${encodeURIComponent(
                    `Explain my existing policy ${extracted.policyNumber} (${extracted.planName}) — what is covered, excluded, and still in its waiting period?`,
                  )}`}
                >
                  <Sparkles className="h-4 w-4" />
                  Ask Follow-up Questions
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
