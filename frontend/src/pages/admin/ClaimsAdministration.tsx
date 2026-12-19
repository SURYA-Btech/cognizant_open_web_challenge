import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, FileText, ShieldAlert, XCircle } from 'lucide-react';
import { useClaims } from '@/hooks/useClaims';
import { claimService } from '@/services/api/claimService';
import type { Claim, ClaimStatus } from '@/types/claim';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ActivityTimeline } from '@/components/common/ActivityTimeline';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/input';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/hooks/useAuth';
import { formatINR } from '@/utils/currency';
import { formatDate } from '@/utils/dates';

export const ClaimsAdministration: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: claims = [], isLoading } = useClaims();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedId, setSelectedId] = useState<string>('');
  const [pendingAction, setPendingAction] = useState<{
    status: ClaimStatus;
    label: string;
    variant: 'success' | 'destructive' | 'default' | 'navy' | 'teal';
  } | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  if (isLoading) return <LoadingSkeleton />;

  const filtered = claims.filter((c) => {
    if (statusFilter !== 'All' && c.status !== statusFilter) return false;
    if (
      search.trim() &&
      !`${c.claimNumber} ${c.customerName} ${c.policyNumber} ${c.hospitalName}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const selected: Claim | undefined =
    claims.find((c) => c.id === selectedId) ?? filtered[0] ?? claims[0];

  const handleConfirmAction = async (reason: string) => {
    if (!selected || !pendingAction) return;
    setIsUpdating(true);
    try {
      const approvedAmount =
        pendingAction.status === 'Approved'
          ? selected.claimAmount
          : pendingAction.status === 'Partially Approved'
            ? Math.round(selected.claimAmount * 0.85)
            : pendingAction.status === 'Rejected'
              ? 0
              : undefined;
      await claimService.reviewClaimAction(selected.id, {
        status: pendingAction.status,
        reason,
        approvedAmount,
        actor: user?.name ?? 'Arvind Bhat',
      });
      await queryClient.invalidateQueries({ queryKey: ['claims'] });
      await queryClient.invalidateQueries({ queryKey: ['audit-logs'] });
      toast({
        title: `Claim updated: ${pendingAction.status}`,
        description: `${selected.claimNumber} updated via mock authorized workflow.`,
        variant: pendingAction.status === 'Rejected' ? 'warning' : 'success',
      });
      setPendingAction(null);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Claims Administration Workspace</h2>
        <p className="text-xs text-brand-muted">
          Authorized review desk. Consequential decisions require confirmation and written remarks (mock API).
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Claims List */}
        <Card className="lg:col-span-4 flex flex-col max-h-[720px]">
          <CardHeader className="space-y-2 pb-3 border-b border-slate-100">
            <CardTitle>Claims Queue ({filtered.length})</CardTitle>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search claim, policy, or name..."
              className="h-9 text-xs"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="All">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Under Review">Under Review</option>
              <option value="Additional Information Required">Additional Info Required</option>
              <option value="Assessment Completed">Assessment Completed</option>
              <option value="Approved">Approved</option>
              <option value="Partially Approved">Partially Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Settlement Completed">Settlement Completed</option>
            </Select>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto pt-3 space-y-2">
            {filtered.map((c) => {
              const isSelected = selected?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition-all ${
                    isSelected
                      ? 'border-brand-blue bg-blue-50/50 ring-1 ring-brand-blue/20'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-brand-navy">{c.claimNumber}</span>
                    <span className="font-bold">{formatINR(c.claimAmount)}</span>
                  </div>
                  <p className="mt-1 font-semibold text-brand-text">{c.customerName}</p>
                  <p className="truncate text-[11px] text-brand-muted">{c.hospitalName}</p>
                  <div className="mt-2">
                    <StatusBadge status={c.status} />
                  </div>
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Main Detail Panel */}
        <Card className="lg:col-span-8">
          {!selected ? (
            <CardContent className="py-16 text-center text-xs text-brand-muted">
              Select a claim from the left panel to review.
            </CardContent>
          ) : (
            <>
              <CardHeader className="border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="font-mono text-xl text-brand-navy">
                        {selected.claimNumber}
                      </CardTitle>
                      <StatusBadge status={selected.status} />
                    </div>
                    <CardDescription className="mt-1">
                      {selected.claimType} • Policy {selected.policyNumber} • Submitted{' '}
                      {formatDate(selected.submittedDate)}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-brand-muted">Claimed Amount</p>
                    <p className="text-2xl font-extrabold text-brand-navy">
                      {formatINR(selected.claimAmount)}
                    </p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-5 pt-5 text-xs">
                <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-brand-muted">Customer</p>
                    <p className="font-bold text-brand-text">{selected.customerName}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Hospital</p>
                    <p className="font-bold text-brand-text">{selected.hospitalName}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Treatment</p>
                    <p className="font-bold text-brand-text">{selected.treatmentCategory}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Admission Date</p>
                    <p className="font-semibold">{formatDate(selected.admissionDate)}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Assigned Team</p>
                    <p className="font-semibold">{selected.assignedTeam}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Approved Amount</p>
                    <p className="font-bold text-status-success">
                      {selected.approvedAmount !== undefined
                        ? formatINR(selected.approvedAmount)
                        : 'Pending'}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 font-bold text-brand-navy">Submitted Documents</h4>
                  <div className="flex flex-wrap gap-2">
                    {selected.documents.map((d) => (
                      <span
                        key={d}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-medium"
                      >
                        <FileText className="h-3.5 w-3.5 text-brand-blue" />
                        {d}
                      </span>
                    ))}
                  </div>
                </div>

                {selected.remarks && (
                  <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3 text-brand-navy">
                    <strong>Internal Remarks:</strong> {selected.remarks}
                  </div>
                )}

                <div>
                  <h4 className="mb-3 font-bold text-brand-navy">Assessment Timeline</h4>
                  <ActivityTimeline
                    items={selected.timeline.map((t) => ({
                      title: t.step,
                      subtitle: t.note,
                      date: t.date,
                      status: t.status,
                    }))}
                  />
                </div>

                {/* Authorized Review Actions */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                  <p className="flex items-center gap-1.5 font-bold text-brand-navy">
                    <ShieldAlert className="h-4 w-4 text-brand-teal" />
                    Authorized Review Actions (Confirmation & Reason Required)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() =>
                        setPendingAction({
                          status: 'Approved',
                          label: 'Approve Claim',
                          variant: 'success',
                        })
                      }
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="teal"
                      onClick={() =>
                        setPendingAction({
                          status: 'Partially Approved',
                          label: 'Partially Approve (85%)',
                          variant: 'teal',
                        })
                      }
                    >
                      Partially Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setPendingAction({
                          status: 'Additional Information Required',
                          label: 'Request Documents',
                          variant: 'navy',
                        })
                      }
                    >
                      Request Additional Docs
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setPendingAction({
                          status: 'Under Review',
                          label: 'Escalate Claim',
                          variant: 'default',
                        })
                      }
                    >
                      Escalate
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() =>
                        setPendingAction({
                          status: 'Rejected',
                          label: 'Reject Claim',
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
        open={Boolean(pendingAction)}
        onOpenChange={(o) => !o && setPendingAction(null)}
        title={`${pendingAction?.label ?? 'Confirm Action'} — ${selected?.claimNumber ?? ''}`}
        description="This action updates the mock claim state and writes an entry to the Audit Logs."
        confirmLabel={pendingAction?.label ?? 'Confirm'}
        confirmVariant={pendingAction?.variant ?? 'default'}
        requireReason
        isLoading={isUpdating}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
};
