import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Upload } from 'lucide-react';
import { authorizationService } from '@/services/api/hospitalService';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import { patientService } from '@/services/api/patientService';
import type { PreAuthorization } from '@/types/hospital';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ActivityTimeline } from '@/components/common/ActivityTimeline';
import { FileUploadDropzone } from '@/components/forms/FileUploadDropzone';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  const [params] = useSearchParams();
  const patientIdParam = params.get('patientId');
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['pre-auths'],
    queryFn: () => authorizationService.getPreAuthorizations(),
  });
  const { data: sharedRequests = [] } = useQuery({
    queryKey: ['hospital-requests'],
    queryFn: () => hospitalRequestService.getHospitalRequests(),
  });
  const { data: patients = [] } = useQuery({
    queryKey: ['hospital-patients'],
    queryFn: () => patientService.getPatients(),
  });

  const [selected, setSelected] = useState<PreAuthorization | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [patientRef, setPatientRef] = useState('PAT1001');
  const [patientName, setPatientName] = useState('Aarav Kumar');
  const [policyNumber, setPolicyNumber] = useState('POL1001');
  const [admissionDate] = useState(new Date().toISOString().slice(0, 10));
  const [treatment, setTreatment] = useState(TREATMENT_CATEGORIES[0]);
  const [treatmentDesc, setTreatmentDesc] = useState('Coronary Angiography & Cardiac Observation');
  const [estimatedCost, setEstimatedCost] = useState(75000);
  const [verifRef, setVerifRef] = useState('REQ1001');
  const [notes, setNotes] = useState('');
  const [documents, setDocuments] = useState<string[]>(['Clinical_Estimate.pdf', 'Policy_HealthCard.pdf']);

  useEffect(() => {
    if (!patientIdParam || patients.length === 0) return;
    const match = patients.find((p) => p.id.toUpperCase() === patientIdParam.toUpperCase());
    if (match) {
      setPatientRef(match.id);
      setPatientName(match.name);
      setPolicyNumber(match.policyNumber);
      setTreatment(match.treatmentCategory);
      setTreatmentDesc(match.treatment);
      setVerifRef(match.lastVerificationRef ?? '');
      setNewOpen(true);
    }
  }, [patientIdParam, patients]);

  if (isLoading) return <LoadingSkeleton />;

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    try {
      const createdReq = await hospitalRequestService.submitHospitalRequest({
        patientId: patientRef,
        patientName,
        policyNumber,
        requestType: 'Cashless Eligibility',
        treatmentDescription: treatmentDesc || treatment,
        estimatedCost: Number(estimatedCost),
        verificationReference: verifRef || undefined,
        supportingDocuments: documents,
      });

      await authorizationService.createPreAuth({
        patientReference: patientRef,
        patientName,
        policyNumber,
        hospitalId: 'HOSP-01',
        hospitalName: 'NovaCare Hospital',
        admissionDate,
        treatmentCategory: treatment,
        estimatedCost: Number(estimatedCost),
        status: 'Submitted',
        documents,
        notes: `${notes} (Linked Ref: ${createdReq.requestId})`.trim(),
      });

      await queryClient.invalidateQueries({ queryKey: ['pre-auths'] });
      await queryClient.invalidateQueries({ queryKey: ['hospital-requests'] });
      setConfirmOpen(false);
      setNewOpen(false);
      toast({
        title: 'Cashless request submitted (Demo Mode)',
        description: `Reference ${createdReq.requestId} is now visible in MediSure AI Hospital Requests.`,
        variant: 'success',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A4D68]">Cashless Treatment Requests &amp; Pre-Auth</h2>
          <p className="text-xs text-brand-muted">
            Requests submitted here appear immediately inside the Insurance Company&apos;s Hospital Requests queue (shared localStorage in Demo Mode).
          </p>
        </div>
        <Button size="sm" variant="teal" onClick={() => setNewOpen(true)}>
          <Plus className="h-4 w-4" />
          New Cashless Request
        </Button>
      </div>

      {/* Live Synced Hospital Requests Tracker */}
      <Card>
        <CardHeader>
          <CardTitle>Submitted Insurance Requests — Live Sync Status ({sharedRequests.length})</CardTitle>
          <CardDescription>
            Status updates made by MediSure AI Insurance employees appear here automatically.
          </CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
              <tr>
                <th className="px-3 py-2.5">Request ID</th>
                <th className="px-3 py-2.5">Patient</th>
                <th className="px-3 py-2.5">Policy</th>
                <th className="px-3 py-2.5">Request Type</th>
                <th className="px-3 py-2.5">Est. Cost</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Insurance Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sharedRequests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-mono font-bold text-[#0A4D68]">{req.requestId}</td>
                  <td className="px-3 py-2.5 font-semibold">{req.patientName}<span className="block text-[10px] font-normal font-mono text-brand-muted">{req.patientId}</span></td>
                  <td className="px-3 py-2.5 font-mono">{req.policyNumber}</td>
                  <td className="px-3 py-2.5">{req.requestType}</td>
                  <td className="px-3 py-2.5 font-semibold">{req.estimatedCost ? formatINR(req.estimatedCost) : '—'}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={req.requestStatus} /></td>
                  <td className="px-3 py-2.5 max-w-[260px] text-[11px] text-brand-muted">
                    {req.reviewRemarks || req.agentSummary || 'Awaiting insurer review'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Existing Pre-Authorization Cards */}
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
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* New Cashless Treatment Request Modal */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent maxWidthClass="max-w-xl">
          <DialogHeader>
            <DialogTitle>Submit Cashless Treatment Request</DialogTitle>
            <DialogDescription>Submits to MediSure AI Insurance Company&apos;s Hospital Requests queue (Demo Mode)</DialogDescription>
          </DialogHeader>
          <div className="space-y-3.5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Patient ID</Label>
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
                <Label>Previous Verification Ref</Label>
                <Input value={verifRef} onChange={(e) => setVerifRef(e.target.value)} placeholder="e.g., REQ1001" />
              </div>
              <div className="space-y-1">
                <Label>Treatment Category</Label>
                <Select value={treatment} onChange={(e) => setTreatment(e.target.value)}>
                  {TREATMENT_CATEGORIES.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Estimated Treatment Cost (₹)</Label>
                <Input
                  type="number"
                  value={estimatedCost}
                  onChange={(e) => setEstimatedCost(Number(e.target.value))}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Treatment Description</Label>
              <Input value={treatmentDesc} onChange={(e) => setTreatmentDesc(e.target.value)} />
            </div>
            <FileUploadDropzone
              files={documents}
              onAddFiles={(names) => setDocuments((p) => [...p, ...names])}
              onRemoveFile={(i) => setDocuments((p) => p.filter((_, idx) => idx !== i))}
            />
            <div className="space-y-1">
              <Label>Clinical Notes</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setNewOpen(false)}>Cancel</Button>
              <Button variant="teal" onClick={() => setConfirmOpen(true)}>
                Review &amp; Submit Request
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm Cashless Request Submission"
        description={`Send cashless request for ${patientName} (${patientRef}, Policy ${policyNumber}) for estimated ${formatINR(Number(estimatedCost))} to MediSure AI Insurance Company?`}
        confirmLabel="Confirm & Send Request"
        confirmVariant="teal"
        isLoading={isSubmitting}
        onConfirm={handleConfirmSubmit}
      />
    </div>
  );
};
