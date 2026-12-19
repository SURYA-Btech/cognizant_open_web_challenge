import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Upload } from 'lucide-react';
import { authorizationService } from '@/services/api/hospitalService';
import type { PreAuthorization } from '@/types/hospital';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ActivityTimeline } from '@/components/common/ActivityTimeline';
import { FileUploadDropzone } from '@/components/forms/FileUploadDropzone';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/card';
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
import { formatDate, formatDateTime } from '@/utils/dates';

export const PreAuthorizationPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['pre-auths'],
    queryFn: () => authorizationService.getPreAuthorizations(),
  });

  const [selected, setSelected] = useState<PreAuthorization | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const [patientRef, setPatientRef] = useState('PAT-9001');
  const [patientName, setPatientName] = useState('Arjun Nair');
  const [policyNumber, setPolicyNumber] = useState('MS-10051');
  const [admissionDate, setAdmissionDate] = useState(new Date().toISOString().slice(0, 10));
  const [treatment, setTreatment] = useState(TREATMENT_CATEGORIES[0]);
  const [estimatedCost, setEstimatedCost] = useState(180000);
  const [notes, setNotes] = useState('');
  const [documents, setDocuments] = useState<string[]>(['Clinical_Estimate.pdf']);

  if (isLoading) return <LoadingSkeleton />;

  const handleSave = async (asDraft: boolean) => {
    const created = await authorizationService.createPreAuth({
      patientReference: patientRef,
      patientName,
      policyNumber,
      hospitalId: 'HOSP-01',
      hospitalName: 'NovaCare Multispeciality Hospital',
      admissionDate,
      treatmentCategory: treatment,
      estimatedCost: Number(estimatedCost),
      status: asDraft ? 'Draft' : 'Submitted',
      documents,
      notes,
    });
    await queryClient.invalidateQueries({ queryKey: ['pre-auths'] });
    setNewOpen(false);
    toast({
      title: asDraft ? 'Pre-auth draft saved' : 'Pre-authorization submitted',
      description: `Reference ${created.referenceNumber} created.`,
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-brand-navy">Cashless Pre-Authorization</h2>
          <p className="text-xs text-brand-muted">
            Submit and track cashless authorization requests before planned or emergency admission.
          </p>
        </div>
        <Button size="sm" onClick={() => setNewOpen(true)}>
          <Plus className="h-4 w-4" />
          New Pre-Authorization
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((pa) => (
          <Card key={pa.id} className="p-5 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-xs font-bold text-brand-navy">{pa.referenceNumber}</p>
                <h3 className="mt-1 text-base font-bold text-brand-text">{pa.patientName}</h3>
                <p className="text-[11px] text-brand-muted">
                  {pa.patientReference} • Policy {pa.policyNumber} • {pa.treatmentCategory}
                </p>
              </div>
              <StatusBadge status={pa.status} />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
              <div>
                <p className="text-brand-muted">Requested Amount</p>
                <p className="font-bold text-brand-navy">{formatINR(pa.estimatedCost)}</p>
              </div>
              <div>
                <p className="text-brand-muted">Authorized Amount</p>
                <p className="font-bold text-brand-teal">
                  {pa.authorizedAmount !== undefined ? formatINR(pa.authorizedAmount) : 'Pending'}
                </p>
              </div>
              <div>
                <p className="text-brand-muted">Admission Date</p>
                <p className="font-semibold">{formatDate(pa.admissionDate)}</p>
              </div>
              <div>
                <p className="text-brand-muted">Last Updated</p>
                <p className="font-semibold">{formatDateTime(pa.lastUpdated)}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button size="sm" variant="outline" onClick={() => setSelected(pa)}>
                Track Request
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  toast({
                    title: 'Document upload queued (demo)',
                    description: `Attached supplementary note to ${pa.referenceNumber}.`,
                    variant: 'info',
                  })
                }
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Docs
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Track Dialog */}
      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent maxWidthClass="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <DialogTitle className="font-mono">{selected.referenceNumber}</DialogTitle>
                  <StatusBadge status={selected.status} />
                </div>
                <DialogDescription>
                  {selected.patientName} • {selected.hospitalName}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-xs">
                <ActivityTimeline
                  items={selected.timeline.map((t) => ({
                    title: t.step,
                    date: t.date,
                    status: t.status,
                  }))}
                />
                {selected.conditions && selected.conditions.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
                    <p className="font-bold mb-1">Conditions / Queries</p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {selected.conditions.map((c) => <li key={c}>{c}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* New Pre-Auth Modal */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent maxWidthClass="max-w-xl">
          <DialogHeader>
            <DialogTitle>Request Cashless Pre-Authorization</DialogTitle>
            <DialogDescription>Submits to the mock insurer pre-auth queue</DialogDescription>
          </DialogHeader>
          <div className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Patient Reference</Label>
                <Input value={patientRef} onChange={(e) => setPatientRef(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Patient Name</Label>
                <Input value={patientName} onChange={(e) => setPatientName(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Policy Number</Label>
                <Input value={policyNumber} onChange={(e) => setPolicyNumber(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Admission Date</Label>
                <Input type="date" value={admissionDate} onChange={(e) => setAdmissionDate(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Treatment Category</Label>
                <Select value={treatment} onChange={(e) => setTreatment(e.target.value)}>
                  {TREATMENT_CATEGORIES.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Estimated Cost (₹)</Label>
                <Input
                  type="number"
                  value={estimatedCost}
                  onChange={(e) => setEstimatedCost(Number(e.target.value))}
                />
              </div>
            </div>
            <FileUploadDropzone
              files={documents}
              onAddFiles={(names) => setDocuments((p) => [...p, ...names])}
              onRemoveFile={(i) => setDocuments((p) => p.filter((_, idx) => idx !== i))}
            />
            <div className="space-y-1">
              <Label>Additional Clinical Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => handleSave(true)}>Save Draft</Button>
              <Button variant="teal" onClick={() => handleSave(false)}>Submit Request</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
