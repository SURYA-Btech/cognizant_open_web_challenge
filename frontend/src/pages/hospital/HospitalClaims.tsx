import React, { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Download, Plus } from 'lucide-react';
import { useClaims } from '@/hooks/useClaims';
import { claimService } from '@/services/api/claimService';
import type { Claim } from '@/types/claim';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FileUploadDropzone } from '@/components/forms/FileUploadDropzone';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/context/ToastContext';
import { TREATMENT_CATEGORIES } from '@/utils/constants';
import { csvDownload } from '@/utils/validation';
import { formatINR } from '@/utils/currency';

export const HospitalClaims: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: claims = [], isLoading } = useClaims();

  const [newOpen, setNewOpen] = useState(false);
  const [policyNumber, setPolicyNumber] = useState('MS-10021');
  const [treatment, setTreatment] = useState(TREATMENT_CATEGORIES[0]);
  const [claimAmount, setClaimAmount] = useState(95000);
  const [documents, setDocuments] = useState<string[]>(['Final_Bill.pdf', 'Discharge_Summary.pdf']);

  const columns: ColumnDef<Claim, unknown>[] = useMemo(
    () => [
      {
        accessorKey: 'claimNumber',
        header: 'Claim Ref',
        cell: ({ row }) => <span className="font-mono font-bold text-brand-navy">{row.original.claimNumber}</span>,
      },
      { accessorKey: 'customerName', header: 'Patient' },
      { accessorKey: 'policyNumber', header: 'Policy' },
      { accessorKey: 'claimType', header: 'Type' },
      {
        accessorKey: 'claimAmount',
        header: 'Claimed',
        cell: ({ row }) => <span className="font-semibold">{formatINR(row.original.claimAmount)}</span>,
      },
      {
        accessorKey: 'deductions',
        header: 'Deductions',
        cell: ({ row }) => formatINR(row.original.deductions ?? 0),
      },
      {
        accessorKey: 'outstandingAmount',
        header: 'Outstanding',
        cell: ({ row }) => (
          <span className="font-bold text-brand-teal">
            {formatINR(row.original.outstandingAmount ?? 0)}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
    ],
    [],
  );

  if (isLoading) return <LoadingSkeleton />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await claimService.submitClaim(
      {
        policyNumber,
        hospitalId: 'HOSP-01',
        claimType: 'Cashless',
        treatmentCategory: treatment,
        claimAmount: Number(claimAmount),
        admissionDate: new Date().toISOString().slice(0, 10),
        documents,
      },
      'Hospital TPA Submission',
      'CUST-101',
    );
    await queryClient.invalidateQueries({ queryKey: ['claims'] });
    setNewOpen(false);
    toast({ title: 'Hospital claim submitted', description: `Ref: ${created.claimNumber}`, variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-brand-navy">Hospital Claims Management</h2>
          <p className="text-xs text-brand-muted">
            Submit final bills and discharge summaries, monitor deductions, and track settlement status.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              csvDownload(
                'hospital_claims_report.csv',
                claims.map((c) => ({
                  ClaimNumber: c.claimNumber,
                  Patient: c.customerName,
                  Policy: c.policyNumber,
                  ClaimedINR: c.claimAmount,
                  DeductionsINR: c.deductions ?? 0,
                  OutstandingINR: c.outstandingAmount ?? 0,
                  Status: c.status,
                })),
              );
              toast({ title: 'Claims report exported', variant: 'success' });
            }}
          >
            <Download className="h-4 w-4" />
            Download Report
          </Button>
          <Button size="sm" onClick={() => setNewOpen(true)}>
            <Plus className="h-4 w-4" />
            Submit Hospital Claim
          </Button>
        </div>
      </div>

      <DataTable data={claims} columns={columns} searchPlaceholder="Search claims..." />

      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent maxWidthClass="max-w-lg">
          <DialogHeader>
            <DialogTitle>Submit Hospital Claim</DialogTitle>
            <DialogDescription>Attach final itemized bill and discharge summary</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1">
              <Label>Policy Number</Label>
              <Input value={policyNumber} onChange={(e) => setPolicyNumber(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Treatment Category</Label>
              <Select value={treatment} onChange={(e) => setTreatment(e.target.value)}>
                {TREATMENT_CATEGORIES.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Final Bill Amount (₹)</Label>
              <Input type="number" value={claimAmount} onChange={(e) => setClaimAmount(Number(e.target.value))} />
            </div>
            <FileUploadDropzone
              label="Upload Final Bill & Discharge Summary"
              files={documents}
              onAddFiles={(names) => setDocuments((p) => [...p, ...names])}
              onRemoveFile={(i) => setDocuments((p) => p.filter((_, idx) => idx !== i))}
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setNewOpen(false)}>Cancel</Button>
              <Button type="submit">Submit Claim</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
