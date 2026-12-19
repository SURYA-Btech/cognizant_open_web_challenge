import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Plus, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePolicies } from '@/hooks/usePolicies';
import { useClaims } from '@/hooks/useClaims';
import { claimService } from '@/services/api/claimService';
import { hospitalService } from '@/services/api/hospitalService';
import type { Claim, ClaimCategory } from '@/types/claim';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { ActivityTimeline } from '@/components/common/ActivityTimeline';
import { FileUploadDropzone } from '@/components/forms/FileUploadDropzone';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/context/ToastContext';
import { TREATMENT_CATEGORIES } from '@/utils/constants';
import { formatINR } from '@/utils/currency';
import { formatDate } from '@/utils/dates';

export const ClaimsPage: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const customerId = user?.customerId ?? 'CUST-101';

  const { data: claims = [], isLoading } = useClaims({ customerId });
  const { data: policies = [] } = usePolicies(customerId);
  const { data: hospitals = [] } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => hospitalService.getHospitals(),
  });

  const [typeFilter, setTypeFilter] = useState<'All' | ClaimCategory>('All');
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [policyNumber, setPolicyNumber] = useState('MS-10021');
  const [hospitalId, setHospitalId] = useState('HOSP-01');
  const [claimType, setClaimType] = useState<ClaimCategory>('Reimbursement');
  const [treatmentCategory, setTreatmentCategory] = useState(TREATMENT_CATEGORIES[0]);
  const [claimAmount, setClaimAmount] = useState(45000);
  const [admissionDate, setAdmissionDate] = useState(new Date().toISOString().slice(0, 10));
  const [dischargeDate, setDischargeDate] = useState('');
  const [notes, setNotes] = useState('');
  const [documents, setDocuments] = useState<string[]>([]);
  const [incidentType, setIncidentType] = useState('');
  const [firAttached, setFirAttached] = useState(false);

  const filtered = useMemo(
    () => (typeFilter === 'All' ? claims : claims.filter((c) => c.claimType === typeFilter)),
    [claims, typeFilter],
  );

  const columns: ColumnDef<Claim, unknown>[] = useMemo(
    () => [
      {
        accessorKey: 'claimNumber',
        header: 'Claim ID',
        cell: ({ row }) => (
          <span className="font-mono font-bold text-brand-navy">{row.original.claimNumber}</span>
        ),
      },
      { accessorKey: 'policyNumber', header: 'Policy' },
      { accessorKey: 'claimType', header: 'Category' },
      { accessorKey: 'hospitalName', header: 'Hospital' },
      {
        accessorKey: 'claimAmount',
        header: 'Claim Amount',
        cell: ({ row }) => <span className="font-bold">{formatINR(row.original.claimAmount)}</span>,
      },
      {
        accessorKey: 'submittedDate',
        header: 'Date',
        cell: ({ row }) => formatDate(row.original.submittedDate),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: 'Action',
        enableSorting: false,
        cell: ({ row }) => (
          <Button size="sm" variant="outline" onClick={() => setSelectedClaim(row.original)}>
            View Details
          </Button>
        ),
      },
    ],
    [],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (claimAmount <= 0) {
      toast({ title: 'Enter valid claim amount', variant: 'error' });
      return;
    }
    setSubmitting(true);
    try {
      const created = await claimService.submitClaim(
        {
          policyNumber,
          hospitalId,
          claimType,
          treatmentCategory,
          claimAmount: Number(claimAmount),
          admissionDate,
          dischargeDate: dischargeDate || undefined,
          documents,
          notes,
          accidentDetails:
            claimType === 'Accident'
              ? { incidentDate: admissionDate, incidentType: incidentType || 'Accidental injury', firAttached }
              : undefined,
        },
        user?.name ?? 'Surya Narayanan',
        customerId,
      );
      await queryClient.invalidateQueries({ queryKey: ['claims'] });
      setNewOpen(false);
      setDocuments([]);
      setNotes('');
      toast({
        title: 'Claim submitted successfully',
        description: `Reference ${created.claimNumber} is now in review (mock workflow).`,
        variant: 'success',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-brand-navy">Claims Management</h2>
          <p className="text-xs text-brand-muted">
            Submit cashless, reimbursement, or accident claims. Final decisions are issued only by
            authorized insurer workflows.
          </p>
        </div>
        <Button onClick={() => setNewOpen(true)} size="sm">
          <Plus className="h-4 w-4" />
          Submit New Claim
        </Button>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search by claim ID, hospital, or policy..."
        toolbarExtra={
          <div className="flex gap-1.5">
            {(['All', 'Cashless', 'Reimbursement', 'Accident'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  typeFilter === t
                    ? 'bg-brand-navy text-white'
                    : 'border border-brand-border bg-white text-brand-muted hover:text-brand-navy'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        }
      />

      {/* Claim Detail Modal */}
      <Dialog open={Boolean(selectedClaim)} onOpenChange={(o) => !o && setSelectedClaim(null)}>
        <DialogContent maxWidthClass="max-w-2xl">
          {selectedClaim && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="font-mono">{selectedClaim.claimNumber}</DialogTitle>
                  <StatusBadge status={selectedClaim.status} />
                </div>
                <DialogDescription>
                  {selectedClaim.claimType} Claim • Policy {selectedClaim.policyNumber}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-5 text-xs">
                <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
                  <div>
                    <p className="text-brand-muted">Hospital</p>
                    <p className="font-bold">{selectedClaim.hospitalName}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Treatment</p>
                    <p className="font-bold">{selectedClaim.treatmentCategory}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Claim Amount</p>
                    <p className="font-extrabold text-brand-navy">
                      {formatINR(selectedClaim.claimAmount)}
                    </p>
                  </div>
                  {selectedClaim.approvedAmount !== undefined && (
                    <div>
                      <p className="text-brand-muted">Approved Amount</p>
                      <p className="font-bold text-status-success">
                        {formatINR(selectedClaim.approvedAmount)}
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-brand-muted">Admission Date</p>
                    <p className="font-semibold">{formatDate(selectedClaim.admissionDate)}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Assigned Team</p>
                    <p className="font-semibold">{selectedClaim.assignedTeam}</p>
                  </div>
                </div>

                {selectedClaim.remarks && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-amber-900">
                    <strong>Assessor Remarks:</strong> {selectedClaim.remarks}
                  </div>
                )}

                <div>
                  <h4 className="mb-3 font-bold text-brand-navy">Claim Progress Timeline</h4>
                  <ActivityTimeline
                    items={selectedClaim.timeline.map((t) => ({
                      title: t.step,
                      subtitle: t.note,
                      date: t.date,
                      status: t.status,
                    }))}
                  />
                </div>

                <div>
                  <h4 className="mb-1.5 font-bold text-brand-navy">Submitted Documents</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedClaim.documents.map((doc) => (
                      <span
                        key={doc}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium"
                      >
                        {doc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Submit Claim Modal */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent maxWidthClass="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Submit New Claim</DialogTitle>
            <DialogDescription>
              Submit a fictional claim to the mock workflow. Final decisions require authorized review.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="claim-policy">Policy</Label>
                <Select
                  id="claim-policy"
                  value={policyNumber}
                  onChange={(e) => setPolicyNumber(e.target.value)}
                >
                  {policies.map((p) => (
                    <option key={p.id} value={p.policyNumber}>
                      {p.policyNumber} — {p.planName}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="claim-type">Claim Category</Label>
                <Select
                  id="claim-type"
                  value={claimType}
                  onChange={(e) => setClaimType(e.target.value as ClaimCategory)}
                >
                  <option value="Reimbursement">Reimbursement</option>
                  <option value="Cashless">Cashless Hospitalization</option>
                  <option value="Accident">Accident-Related Claim</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="claim-hospital">Hospital</Label>
                <Select
                  id="claim-hospital"
                  value={hospitalId}
                  onChange={(e) => setHospitalId(e.target.value)}
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} ({h.city})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="claim-treatment">Treatment Category</Label>
                <Select
                  id="claim-treatment"
                  value={treatmentCategory}
                  onChange={(e) => setTreatmentCategory(e.target.value)}
                >
                  {TREATMENT_CATEGORIES.map((tc) => (
                    <option key={tc} value={tc}>{tc}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="claim-amount">Claim Amount (₹)</Label>
                <Input
                  id="claim-amount"
                  type="number"
                  min={100}
                  value={claimAmount}
                  onChange={(e) => setClaimAmount(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="claim-adm">Admission Date</Label>
                <Input
                  id="claim-adm"
                  type="date"
                  value={admissionDate}
                  onChange={(e) => setAdmissionDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="claim-dis">Discharge Date (Optional)</Label>
                <Input
                  id="claim-dis"
                  type="date"
                  value={dischargeDate}
                  onChange={(e) => setDischargeDate(e.target.value)}
                />
              </div>
            </div>

            {claimType === 'Accident' && (
              <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5 text-xs">
                <p className="flex items-center gap-1.5 font-bold text-amber-900">
                  <ShieldAlert className="h-4 w-4 text-status-warning" />
                  Accident Claim Information
                </p>
                <div className="space-y-1.5">
                  <Label>Incident Description</Label>
                  <Input
                    value={incidentType}
                    onChange={(e) => setIncidentType(e.target.value)}
                    placeholder="e.g., Minor road accident injury"
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={firAttached}
                    onChange={(e) => setFirAttached(e.target.checked)}
                  />
                  Incident Report / MLC / FIR document included
                </label>
              </div>
            )}

            <FileUploadDropzone
              files={documents}
              onAddFiles={(names) => setDocuments((prev) => [...prev, ...names])}
              onRemoveFile={(idx) => setDocuments((prev) => prev.filter((_, i) => i !== idx))}
            />

            <div className="space-y-1.5">
              <Label>Additional Notes</Label>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any supporting context for the assessment desk..."
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setNewOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Claim'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
