import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  FileWarning,
  ShieldAlert,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import type { HospitalRequest, HospitalRequestStatus } from '@/types/request';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { AgentCommTimeline } from '@/components/agents/AgentCommTimeline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/hooks/useAuth';
import { formatINR } from '@/utils/currency';
import { formatDateTime } from '@/utils/dates';

export const HospitalRequestsPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['insurance-hospital-requests'],
    queryFn: () => hospitalRequestService.getInsuranceHospitalRequests(),
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [selectedId, setSelectedId] = useState('');
  const [pendingDecision, setPendingDecision] = useState<{
    status: HospitalRequestStatus;
    label: string;
    variant: 'success' | 'destructive' | 'navy';
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const filtered = useMemo(() => {
    return requests.filter((r) => {
      if (statusFilter === 'ManualOnly' && !r.requiresManualReview) return false;
      if (statusFilter !== 'All' && statusFilter !== 'ManualOnly' && r.requestStatus !== statusFilter) {
        return false;
      }
      if (typeFilter !== 'All' && r.requestType !== typeFilter) return false;
      if (
        search.trim() &&
        !`${r.requestId} ${r.patientId} ${r.patientName} ${r.policyNumber} ${r.hospitalName}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [requests, search, statusFilter, typeFilter]);

  const selected: HospitalRequest | undefined =
    requests.find((r) => r.id === selectedId) ?? filtered[0] ?? requests[0];

  const handleConfirmReview = async (remarks: string) => {
    if (!selected || !pendingDecision) return;
    setIsUpdating(true);
    try {
      await hospitalRequestService.reviewHospitalRequest(selected.requestId, {
        requestStatus: pendingDecision.status,
        reviewRemarks: remarks,
        approvedAmount:
          pendingDecision.status === 'Approved' ? selected.estimatedCost : undefined,
        reviewedBy: user?.name ?? 'Arvind Bhat',
      });
      await queryClient.invalidateQueries({ queryKey: ['insurance-hospital-requests'] });
      await queryClient.invalidateQueries({ queryKey: ['hospital-requests'] });
      await queryClient.invalidateQueries({ queryKey: ['hospital-bills'] });
      await queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
      toast({
        title: `${selected.requestId} → ${pendingDecision.status}`,
        description: 'Status synced to NovaCare Hospital workspace (Demo Mode localStorage).',
        variant: pendingDecision.status === 'Rejected' ? 'warning' : 'success',
      });
      setPendingDecision(null);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) return <LoadingSkeleton />;

  const manualCount = requests.filter((r) => r.requiresManualReview).length;
  const autoCount = requests.filter((r) => r.autoProcessed).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1F44]">
            Incoming Hospital Requests (System A → System B)
          </h2>
          <p className="text-xs text-brand-muted">
            Routine policy verifications auto-process via AI agents. Only flagged cashless, pre-auth,
            or high-risk requests require manual employee approval.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="success">{autoCount} Auto-Processed</Badge>
          <Badge variant="warning">{manualCount} Manual Review Needed</Badge>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2.5">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search REQ ID, patient, policy, hospital..."
          className="h-9 max-w-xs text-xs"
        />
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 w-52 text-xs">
          <option value="All">All Statuses</option>
          <option value="ManualOnly">Manual Review Required Only</option>
          <option value="Submitted">Submitted</option>
          <option value="Under Review">Under Review</option>
          <option value="Manual Review Required">Manual Review Required</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
          <option value="Additional Documents Required">Additional Documents Required</option>
          <option value="Completed">Completed (Auto)</option>
        </Select>
        <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="h-9 w-48 text-xs">
          <option value="All">All Request Types</option>
          <option value="Policy Verification">Policy Verification</option>
          <option value="Cashless Eligibility">Cashless Eligibility</option>
          <option value="Bill Verification">Bill Verification</option>
          <option value="Pre-Authorization">Pre-Authorization</option>
          <option value="Claim Submission">Claim Submission</option>
          <option value="Claim Status Enquiry">Claim Status Enquiry</option>
        </Select>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Queue List */}
        <Card className="lg:col-span-5 max-h-[760px] flex flex-col">
          <CardHeader className="pb-3 border-b border-slate-100">
            <CardTitle>Requests Queue ({filtered.length})</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto pt-3 space-y-2">
            {filtered.map((req) => {
              const isSelected = selected?.id === req.id;
              return (
                <button
                  key={req.id}
                  type="button"
                  onClick={() => setSelectedId(req.id)}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition-all ${
                    isSelected
                      ? 'border-brand-blue bg-blue-50/50 ring-1 ring-brand-blue/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#0A1F44]">{req.requestId}</span>
                    <div className="flex items-center gap-1">
                      {req.autoProcessed && (
                        <Badge variant="teal" className="text-[9px] py-0 px-1.5">
                          <Sparkles className="h-2.5 w-2.5" />
                          Auto
                        </Badge>
                      )}
                      <StatusBadge status={req.requestStatus} />
                    </div>
                  </div>
                  <p className="mt-1 font-bold text-brand-text">
                    {req.patientName} ({req.patientId})
                  </p>
                  <p className="text-[11px] text-brand-muted">
                    {req.hospitalName} • {req.requestType} • {req.policyNumber}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-500">
                    <span>{req.estimatedCost ? formatINR(req.estimatedCost) : 'Lookup'}</span>
                    <span>{formatDateTime(req.submittedAt)}</span>
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Right Detail & Review Panel */}
        <Card className="lg:col-span-7">
          {!selected ? (
            <CardContent className="py-16 text-center text-xs text-brand-muted">
              Select a hospital request to inspect agent results and review.
            </CardContent>
          ) : (
            <>
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="font-mono text-xl text-[#0A1F44]">
                        {selected.requestId}
                      </CardTitle>
                      <StatusBadge status={selected.requestStatus} />
                      <StatusBadge status={selected.agentStatus} />
                    </div>
                    <CardDescription className="mt-1">
                      {selected.requestType} from {selected.hospitalName} • Submitted{' '}
                      {formatDateTime(selected.submittedAt)}
                    </CardDescription>
                  </div>
                  {selected.fraudRiskScore !== undefined && (
                    <Badge
                      variant={
                        selected.fraudRiskScore >= 65
                          ? 'error'
                          : selected.fraudRiskScore >= 35
                            ? 'warning'
                            : 'success'
                      }
                    >
                      Risk Score: {selected.fraudRiskScore}/100
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-5 text-xs">
                <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
                  <div><p className="text-brand-muted">Patient</p><p className="font-bold">{selected.patientName} ({selected.patientId})</p></div>
                  <div><p className="text-brand-muted">Policy Number</p><p className="font-mono font-bold text-brand-navy">{selected.policyNumber}</p></div>
                  <div><p className="text-brand-muted">Estimated Cost</p><p className="font-bold text-brand-navy">{selected.estimatedCost ? formatINR(selected.estimatedCost) : 'N/A'}</p></div>
                  <div className="sm:col-span-2"><p className="text-brand-muted">Treatment</p><p className="font-semibold">{selected.treatmentDescription}</p></div>
                  <div><p className="text-brand-muted">Linked Bill</p><p className="font-mono font-semibold">{selected.billNumber || '—'}</p></div>
                </div>

                {selected.agentSummary && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 text-brand-navy">
                    <strong>Agent Processing Result:</strong> {selected.agentSummary}
                  </div>
                )}

                {selected.fraudFlags && selected.fraudFlags.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-amber-900 space-y-1">
                    <p className="flex items-center gap-1.5 font-bold">
                      <ShieldAlert className="h-4 w-4 text-amber-600" />
                      Flags Requiring Human Attention
                    </p>
                    <ul className="list-disc pl-5 space-y-0.5">
                      {selected.fraudFlags.map((flag) => <li key={flag}>{flag}</li>)}
                    </ul>
                  </div>
                )}

                {/* Expandable A2A Communication History */}
                <AgentCommTimeline
                  steps={selected.events.map((e) => ({
                    label: e.action,
                    status: e.status === 'Failed' ? 'error' : e.status === 'Manual Review Required' ? 'manual_review' : 'completed',
                    agent: e.sendingAgent,
                    receivingAgent: e.receivingAgent,
                    taskType: e.taskType,
                    timestamp: e.timestamp,
                    durationMs: e.durationMs,
                    summary: e.summary,
                  }))}
                  requestId={selected.requestId}
                  defaultExpanded
                />

                {selected.reviewRemarks && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-emerald-900">
                    <strong>Previous Review Remarks ({selected.reviewedBy || 'Reviewer'}):</strong>{' '}
                    {selected.reviewRemarks}
                  </div>
                )}

                {/* Human Review Controls */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <p className="font-bold text-[#0A1F44]">
                    Human Review Actions (Syncs back to NovaCare Hospital)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() =>
                        setPendingDecision({
                          status: 'Approved',
                          label: 'Approve Request',
                          variant: 'success',
                        })
                      }
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setPendingDecision({
                          status: 'Additional Documents Required',
                          label: 'Request Documents',
                          variant: 'navy',
                        })
                      }
                    >
                      <FileWarning className="h-3.5 w-3.5" />
                      Request Additional Documents
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() =>
                        setPendingDecision({
                          status: 'Rejected',
                          label: 'Reject Request',
                          variant: 'destructive',
                        })
                      }
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </div>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDecision)}
        onOpenChange={(o) => !o && setPendingDecision(null)}
        title={`${pendingDecision?.label ?? 'Review'} — ${selected?.requestId ?? ''}`}
        description="This decision updates the shared demo store so the Hospital Workspace immediately displays the updated request status."
        confirmLabel={pendingDecision?.label ?? 'Confirm'}
        confirmVariant={pendingDecision?.variant ?? 'default'}
        requireReason
        isLoading={isUpdating}
        onConfirm={handleConfirmReview}
      />
    </div>
  );
};
