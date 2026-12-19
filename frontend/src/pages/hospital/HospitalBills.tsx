import React, { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Download,
  Edit3,
  Eye,
  FileCheck2,
  Info,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { billingService } from '@/services/api/billingService';
import { patientService } from '@/services/api/patientService';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import type { BillLineCategory, BillLineItem, HospitalBill } from '@/types/bill';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FileUploadDropzone } from '@/components/forms/FileUploadDropzone';
import { LoadingSkeleton } from '@/components/common/EmptyState';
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
import { csvDownload } from '@/utils/validation';
import { formatINR } from '@/utils/currency';
import { formatDate } from '@/utils/dates';

const EMPTY_LINE_ITEM = (): BillLineItem => ({
  id: `LI-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
  category: 'Treatment',
  description: '',
  quantity: 1,
  unitPrice: 0,
  amount: 0,
});

export const HospitalBills: React.FC = () => {
  const [params] = useSearchParams();
  const filterPatientId = params.get('patientId') ?? '';
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: bills = [], isLoading } = useQuery({
    queryKey: ['hospital-bills'],
    queryFn: () => billingService.getBills(),
  });
  const { data: patients = [] } = useQuery({
    queryKey: ['hospital-patients'],
    queryFn: () => patientService.getPatients(),
  });

  const [selectedBill, setSelectedBill] = useState<HospitalBill | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingBillId, setEditingBillId] = useState<string | null>(null);

  const [patientId, setPatientId] = useState(filterPatientId || 'PAT1001');
  const [treatmentDesc, setTreatmentDesc] = useState('');
  const [estRatio, setEstRatio] = useState(0.8);
  const [lineItems, setLineItems] = useState<BillLineItem[]>([
    { id: 'li-init-1', category: 'Treatment', description: 'Procedure Package', quantity: 1, unitPrice: 35000, amount: 35000 },
    { id: 'li-init-2', category: 'Room', description: 'Room Charges (2 days)', quantity: 2, unitPrice: 5000, amount: 10000 },
  ]);
  const [documents, setDocuments] = useState<string[]>(['Itemized_Bill_Draft.pdf']);
  const [notes, setNotes] = useState('');

  const displayBills = useMemo(
    () => (filterPatientId ? bills.filter((b) => b.patientId === filterPatientId) : bills),
    [bills, filterPatientId],
  );

  const openCreateModal = () => {
    setEditingBillId(null);
    setPatientId(filterPatientId || 'PAT1001');
    setTreatmentDesc('');
    setEstRatio(0.8);
    setLineItems([
      { id: `LI-${Date.now()}-1`, category: 'Treatment', description: 'Treatment Charges', quantity: 1, unitPrice: 40000, amount: 40000 },
      { id: `LI-${Date.now()}-2`, category: 'Room', description: 'Room Charges', quantity: 2, unitPrice: 5000, amount: 10000 },
      { id: `LI-${Date.now()}-3`, category: 'Medicine', description: 'Pharmacy Charges', quantity: 1, unitPrice: 10000, amount: 10000 },
      { id: `LI-${Date.now()}-4`, category: 'Laboratory', description: 'Lab Tests', quantity: 1, unitPrice: 5000, amount: 5000 },
    ]);
    setDocuments(['Hospital_Bill_Estimate.pdf']);
    setNotes('');
    setEditorOpen(true);
  };

  const openEditModal = (bill: HospitalBill) => {
    setEditingBillId(bill.id);
    setPatientId(bill.patientId);
    setTreatmentDesc(bill.treatmentDescription);
    setEstRatio(bill.totalAmount > 0 ? bill.estimatedInsuranceCoverage / bill.totalAmount : 0.8);
    setLineItems(bill.lineItems.map((l) => ({ ...l })));
    setDocuments([...bill.documents]);
    setNotes(bill.notes ?? '');
    setEditorOpen(true);
  };

  const computedTotal = lineItems.reduce((sum, li) => sum + Number(li.quantity) * Number(li.unitPrice), 0);
  const computedEstCover = Math.round(computedTotal * estRatio);
  const computedEstPayable = Math.max(0, computedTotal - computedEstCover);

  const updateLineItem = (idx: number, patch: Partial<BillLineItem>) => {
    setLineItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, ...patch };
        next.amount = Number(next.quantity) * Number(next.unitPrice);
        return next;
      }),
    );
  };

  const handleSaveBill = async (asDraft: boolean) => {
    const patient = patients.find((p) => p.id === patientId) ?? patients[0];
    if (!patient) return;

    const payload = {
      patientId: patient.id,
      patientName: patient.name,
      policyNumber: patient.policyNumber,
      insuranceCompany: patient.insuranceCompany,
      hospitalId: patient.hospitalId,
      hospitalName: patient.hospitalName,
      treatmentDescription: treatmentDesc.trim() || patient.treatment,
      admissionDate: patient.admissionDate,
      billDate: new Date().toISOString().slice(0, 10),
      lineItems: lineItems.map((l) => ({ ...l, amount: Number(l.quantity) * Number(l.unitPrice) })),
      totalAmount: computedTotal,
      estimatedInsuranceCoverage: computedEstCover,
      estimatedPatientPayable: computedEstPayable,
      claimStatus: asDraft ? ('Draft' as const) : ('Pending Verification' as const),
      documents,
      notes,
      isDraft: asDraft,
    };

    if (editingBillId) {
      await billingService.updateBill(editingBillId, payload);
      toast({ title: asDraft ? 'Draft bill updated' : 'Bill finalized', variant: 'success' });
    } else {
      const created = await billingService.createBill(payload);
      toast({ title: `${created.billNumber} created`, description: `Total ${formatINR(created.totalAmount)}`, variant: 'success' });
    }
    await queryClient.invalidateQueries({ queryKey: ['hospital-bills'] });
    setEditorOpen(false);
  };

  const handleSendForVerification = async (bill: HospitalBill) => {
    const req = await hospitalRequestService.submitHospitalRequest({
      patientId: bill.patientId,
      patientName: bill.patientName,
      policyNumber: bill.policyNumber,
      requestType: 'Bill Verification',
      treatmentDescription: bill.treatmentDescription,
      estimatedCost: bill.totalAmount,
      billNumber: bill.billNumber,
      supportingDocuments: bill.documents,
    });
    await queryClient.invalidateQueries({ queryKey: ['hospital-bills'] });
    await queryClient.invalidateQueries({ queryKey: ['hospital-requests'] });
    toast({
      title: 'Bill sent for insurance verification',
      description: `Reference ${req.requestId} is now visible in Insurance Hospital Requests.`,
      variant: 'success',
    });
  };

  const handleSubmitClaim = async (bill: HospitalBill) => {
    const req = await hospitalRequestService.submitHospitalRequest({
      patientId: bill.patientId,
      patientName: bill.patientName,
      policyNumber: bill.policyNumber,
      requestType: 'Claim Submission',
      treatmentDescription: bill.treatmentDescription,
      estimatedCost: bill.totalAmount,
      billNumber: bill.billNumber,
      supportingDocuments: bill.documents,
    });
    await queryClient.invalidateQueries({ queryKey: ['hospital-bills'] });
    await queryClient.invalidateQueries({ queryKey: ['hospital-requests'] });
    toast({
      title: 'Bill submitted for claim processing',
      description: `Request ${req.requestId} sent to MediSure AI Insurance Company.`,
      variant: 'success',
    });
  };

  const handleDownloadSummary = useCallback((bill: HospitalBill) => {
    csvDownload(
      `${bill.billNumber}_summary.csv`,
      bill.lineItems.map((li) => ({
        BillNumber: bill.billNumber,
        PatientID: bill.patientId,
        PatientName: bill.patientName,
        Category: li.category,
        Description: li.description,
        Quantity: li.quantity,
        UnitPriceINR: li.unitPrice,
        AmountINR: li.amount,
        TotalBillINR: bill.totalAmount,
        EstimatedInsuranceCoverINR: bill.estimatedInsuranceCoverage,
        EstimatedPatientPayableINR: bill.estimatedPatientPayable,
        ApprovedInsuranceCoverINR: bill.approvedInsuranceCoverage ?? 'Pending Insurer Approval',
      })),
    );
    toast({ title: 'Bill summary downloaded', description: `${bill.billNumber}_summary.csv`, variant: 'success' });
  }, [toast]);

  const columns: ColumnDef<HospitalBill, unknown>[] = useMemo(
    () => [
      {
        accessorKey: 'billNumber',
        header: 'Bill No.',
        cell: ({ row }) => <span className="font-mono font-bold text-[#0A4D68]">{row.original.billNumber}</span>,
      },
      { accessorKey: 'patientId', header: 'Patient ID', cell: ({ row }) => <span className="font-mono">{row.original.patientId}</span> },
      { accessorKey: 'patientName', header: 'Patient Name', cell: ({ row }) => <span className="font-semibold">{row.original.patientName}</span> },
      {
        accessorKey: 'treatmentDescription',
        header: 'Treatment',
        cell: ({ row }) => <span className="line-clamp-1 max-w-[180px]">{row.original.treatmentDescription}</span>,
      },
      { accessorKey: 'admissionDate', header: 'Admission', cell: ({ row }) => formatDate(row.original.admissionDate) },
      { accessorKey: 'billDate', header: 'Bill Date', cell: ({ row }) => formatDate(row.original.billDate) },
      {
        accessorKey: 'totalAmount',
        header: 'Total Bill',
        cell: ({ row }) => <span className="font-bold text-brand-navy">{formatINR(row.original.totalAmount)}</span>,
      },
      {
        accessorKey: 'estimatedInsuranceCoverage',
        header: 'Insurance Cover',
        cell: ({ row }) => {
          const b = row.original;
          return b.approvedInsuranceCoverage !== undefined ? (
            <div>
              <p className="font-bold text-emerald-700">{formatINR(b.approvedInsuranceCoverage)}</p>
              <p className="text-[10px] text-emerald-600">Approved</p>
            </div>
          ) : (
            <div>
              <p className="font-semibold text-teal-700">{formatINR(b.estimatedInsuranceCoverage)}</p>
              <p className="text-[10px] text-amber-600">Estimated</p>
            </div>
          );
        },
      },
      {
        accessorKey: 'estimatedPatientPayable',
        header: 'Patient Payable',
        cell: ({ row }) => <span className="font-semibold">{formatINR(row.original.estimatedPatientPayable)}</span>,
      },
      {
        accessorKey: 'claimStatus',
        header: 'Claim Status',
        cell: ({ row }) => <StatusBadge status={row.original.claimStatus} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => {
          const b = row.original;
          return (
            <div className="flex flex-wrap gap-1">
              <Button size="sm" variant="outline" className="h-7 px-2 text-[11px]" onClick={() => setSelectedBill(b)}>
                <Eye className="h-3 w-3" />
                View
              </Button>
              {b.isDraft && (
                <Button size="sm" variant="ghost" className="h-7 px-1.5" title="Edit Draft" onClick={() => openEditModal(b)}>
                  <Edit3 className="h-3.5 w-3.5 text-brand-blue" />
                </Button>
              )}
              <Button size="sm" variant="ghost" className="h-7 px-1.5" title="Download Summary" onClick={() => handleDownloadSummary(b)}>
                <Download className="h-3.5 w-3.5 text-brand-navy" />
              </Button>
            </div>
          );
        },
      },
    ],
    [handleDownloadSummary],
  );

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A4D68]">Hospital Bill Management</h2>
          <p className="text-xs text-brand-muted">
            Create itemized bills, attach supporting documents, and send bills to MediSure AI for verification or claims.
          </p>
        </div>
        <Button size="sm" variant="teal" onClick={openCreateModal}>
          <Plus className="h-4 w-4" />
          Create Hospital Bill
        </Button>
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900">
        <Info className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
        <span>
          <strong>Estimated vs Approved Coverage:</strong> Hospital-calculated insurance coverage is{' '}
          <strong>estimated only</strong>. Actual approved coverage must come from the MediSure AI
          insurance backend after review.
        </span>
      </div>

      <DataTable
        data={displayBills}
        columns={columns}
        searchPlaceholder="Search bill number, patient ID, or name..."
      />

      {/* Bill Detail Dialog */}
      <Dialog open={Boolean(selectedBill)} onOpenChange={(o) => !o && setSelectedBill(null)}>
        <DialogContent maxWidthClass="max-w-2xl">
          {selectedBill && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <DialogTitle className="font-mono text-[#0A4D68]">{selectedBill.billNumber}</DialogTitle>
                  <StatusBadge status={selectedBill.claimStatus} />
                </div>
                <DialogDescription>
                  {selectedBill.patientName} ({selectedBill.patientId}) • Policy {selectedBill.policyNumber}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-3 gap-3 rounded-xl bg-slate-50 p-3.5">
                  <div>
                    <p className="text-brand-muted">Total Bill Amount</p>
                    <p className="text-base font-extrabold text-brand-navy">{formatINR(selectedBill.totalAmount)}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">
                      {selectedBill.approvedInsuranceCoverage !== undefined
                        ? 'Approved Insurance Cover'
                        : 'Estimated Insurance Cover'}
                    </p>
                    <p className="text-base font-extrabold text-teal-700">
                      {formatINR(
                        selectedBill.approvedInsuranceCoverage ?? selectedBill.estimatedInsuranceCoverage,
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Estimated Patient Payable</p>
                    <p className="text-base font-extrabold text-brand-text">
                      {formatINR(selectedBill.estimatedPatientPayable)}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b text-[10px] font-bold uppercase text-brand-muted">
                      <tr>
                        <th className="px-3 py-2">Category</th>
                        <th className="px-3 py-2">Description</th>
                        <th className="px-3 py-2 text-right">Qty</th>
                        <th className="px-3 py-2 text-right">Unit Price</th>
                        <th className="px-3 py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedBill.lineItems.map((li) => (
                        <tr key={li.id}>
                          <td className="px-3 py-2 font-medium">{li.category}</td>
                          <td className="px-3 py-2">{li.description}</td>
                          <td className="px-3 py-2 text-right">{li.quantity}</td>
                          <td className="px-3 py-2 text-right">{formatINR(li.unitPrice)}</td>
                          <td className="px-3 py-2 text-right font-bold">{formatINR(li.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <Button size="sm" variant="teal" onClick={() => handleSendForVerification(selectedBill)}>
                    <Send className="h-3.5 w-3.5" />
                    Send for Insurance Verification
                  </Button>
                  <Button size="sm" variant="navy" onClick={() => handleSubmitClaim(selectedBill)}>
                    <FileCheck2 className="h-3.5 w-3.5" />
                    Submit for Claim Processing
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDownloadSummary(selectedBill)}>
                    <Download className="h-3.5 w-3.5" />
                    Download Summary
                  </Button>
                  {selectedBill.isDraft && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const b = selectedBill;
                        setSelectedBill(null);
                        openEditModal(b);
                      }}
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit Draft
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Create / Edit Bill Modal */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent maxWidthClass="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{editingBillId ? 'Edit Draft Hospital Bill' : 'Create Hospital Bill'}</DialogTitle>
            <DialogDescription>Add treatment, room, medicine, and laboratory charges.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Patient</Label>
                <Select value={patientId} onChange={(e) => setPatientId(e.target.value)} disabled={Boolean(editingBillId)}>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>{p.id} — {p.name} ({p.policyNumber})</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Treatment Description</Label>
                <Input
                  value={treatmentDesc}
                  onChange={(e) => setTreatmentDesc(e.target.value)}
                  placeholder="e.g., Coronary Angiography"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Bill Line Items</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setLineItems((prev) => [...prev, EMPTY_LINE_ITEM()])}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Charge
                </Button>
              </div>

              <div className="space-y-2">
                {lineItems.map((li, idx) => (
                  <div key={li.id} className="grid items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2 sm:grid-cols-12">
                    <Select
                      value={li.category}
                      onChange={(e) => updateLineItem(idx, { category: e.target.value as BillLineCategory })}
                      className="h-8 text-xs sm:col-span-3"
                    >
                      <option value="Treatment">Treatment</option>
                      <option value="Room">Room</option>
                      <option value="Medicine">Medicine</option>
                      <option value="Laboratory">Laboratory</option>
                      <option value="Consultation">Consultation</option>
                      <option value="Procedure">Procedure</option>
                      <option value="Other">Other</option>
                    </Select>
                    <Input
                      value={li.description}
                      onChange={(e) => updateLineItem(idx, { description: e.target.value })}
                      placeholder="Description"
                      className="h-8 text-xs sm:col-span-4"
                    />
                    <Input
                      type="number"
                      min={1}
                      value={li.quantity}
                      onChange={(e) => updateLineItem(idx, { quantity: Number(e.target.value) })}
                      className="h-8 text-xs sm:col-span-1"
                    />
                    <Input
                      type="number"
                      min={0}
                      value={li.unitPrice}
                      onChange={(e) => updateLineItem(idx, { unitPrice: Number(e.target.value) })}
                      className="h-8 text-xs sm:col-span-2"
                    />
                    <span className="font-bold text-right sm:col-span-1">{formatINR(li.quantity * li.unitPrice)}</span>
                    <button
                      type="button"
                      onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1 text-slate-400 hover:text-status-error sm:col-span-1 justify-self-end"
                      aria-label="Remove charge"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-xl bg-teal-50/70 border border-teal-200 p-3.5">
              <div><p className="text-[11px] text-brand-muted">Total Bill</p><p className="text-base font-extrabold text-brand-navy">{formatINR(computedTotal)}</p></div>
              <div><p className="text-[11px] text-brand-muted">Est. Insurance Cover ({Math.round(estRatio * 100)}%)</p><p className="text-base font-extrabold text-teal-700">{formatINR(computedEstCover)}</p></div>
              <div><p className="text-[11px] text-brand-muted">Est. Patient Payable</p><p className="text-base font-extrabold text-brand-text">{formatINR(computedEstPayable)}</p></div>
            </div>

            <FileUploadDropzone
              label="Attach Supporting Documents (demo filenames only)"
              files={documents}
              onAddFiles={(names) => setDocuments((p) => [...p, ...names])}
              onRemoveFile={(i) => setDocuments((p) => p.filter((_, idx) => idx !== i))}
            />

            <div className="space-y-1">
              <Label>Billing Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes..." />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => handleSaveBill(true)}>
                Save as Draft
              </Button>
              <Button type="button" variant="teal" onClick={() => handleSaveBill(false)}>
                Finalize Bill
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
