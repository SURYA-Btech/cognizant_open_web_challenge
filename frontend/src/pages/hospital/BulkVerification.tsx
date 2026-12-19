import React, { useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { verificationService } from '@/services/api/verificationService';
import type {
  BulkVerificationBatch,
  PatientVerificationInput,
  VerificationResult,
} from '@/types/verification';
import {
  INSURANCE_COMPANIES,
  SAMPLE_BULK_TEMPLATE_CSV,
  TREATMENT_CATEGORIES,
} from '@/utils/constants';
import { csvDownload } from '@/utils/validation';
import { formatINR } from '@/utils/currency';
import { StatCard } from '@/components/dashboard/StatCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/context/ToastContext';

const INITIAL_TEN_PATIENTS: PatientVerificationInput[] = [
  { patientId: 'PAT-9001', patientName: 'Arjun Nair', policyNumber: 'MS-10051', dob: '1988-05-14', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'Cardiology', admissionType: 'Cashless', hospitalId: 'HOSP-01' },
  { patientId: 'PAT-9002', patientName: 'Meera Krishnan', policyNumber: 'MS-10024', dob: '1992-11-03', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'Maternity & Neonatal', admissionType: 'Cashless', hospitalId: 'HOSP-01' },
  { patientId: 'PAT-9003', patientName: 'Rohan Kulkarni', policyNumber: 'MS-10027', dob: '1975-02-20', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'Orthopaedics', admissionType: 'Planned', hospitalId: 'HOSP-01' },
  { patientId: 'PAT-9004', patientName: 'Divya Sharma', policyNumber: 'MS-10030', dob: '1961-08-19', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'Ophthalmology', admissionType: 'Day Care', hospitalId: 'HOSP-01' },
  { patientId: 'PAT-9005', patientName: 'Karthik Subramanian', policyNumber: 'MS-10033', dob: '1984-07-12', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'Accident & Trauma Care', admissionType: 'Emergency', hospitalId: 'HOSP-01' },
  { patientId: 'PAT-9006', patientName: 'Sneha Joshi', policyNumber: 'MS-10036', dob: '1995-03-28', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'ENT', admissionType: 'Planned', hospitalId: 'HOSP-01' },
  { patientId: 'PAT-9007', patientName: 'Vikramaditya Rao', policyNumber: 'MS-10039', dob: '1969-12-09', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'Nephrology & Dialysis', admissionType: 'Planned', hospitalId: 'HOSP-01' },
  { patientId: 'PAT-9008', patientName: 'Ananya Chatterjee', policyNumber: 'MS-10042', dob: '1990-09-25', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'General Surgery', admissionType: 'Cashless', hospitalId: 'HOSP-01' },
  { patientId: 'PAT-9009', patientName: 'Siddharth Menon', policyNumber: 'MS-10045', dob: '1982-04-17', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'Neurology', admissionType: 'Emergency', hospitalId: 'HOSP-01' },
  { patientId: 'PAT-9010', patientName: 'Pooja Deshmukh', policyNumber: 'MS-10048', dob: '1979-06-30', insuranceCompany: INSURANCE_COMPANIES[0], treatmentCategory: 'Internal Medicine', admissionType: 'Planned', hospitalId: 'HOSP-01' },
];

const AGENT_PIPELINE_LABELS = [
  'Hospital request received',
  'Hospital identity verified',
  'Insurance agent contacted',
  'Policy records checked',
  'Eligibility results received',
  'Consolidated report generated',
];

export const BulkVerification: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [insuranceCompany, setInsuranceCompany] = useState(INSURANCE_COMPANIES[0]);
  const [records, setRecords] = useState<PatientVerificationInput[]>(INITIAL_TEN_PATIENTS);
  const [simulatePartial, setSimulatePartial] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(-1);
  const [batch, setBatch] = useState<BulkVerificationBatch | null>(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedDetail, setSelectedDetail] = useState<VerificationResult | null>(null);
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  // Manual row add
  const [newName, setNewName] = useState('');
  const [newPolicy, setNewPolicy] = useState('');
  const [newTreatment, setNewTreatment] = useState(TREATMENT_CATEGORIES[0]);

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_BULK_TEMPLATE_CSV], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'medisure_bulk_verification_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: 'Template downloaded', description: 'Sample CSV with 10 fictional patients.', variant: 'info' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.name.endsWith('.csv')) {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || '');
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        if (lines.length < 2) {
          toast({ title: 'Empty CSV file', variant: 'error' });
          return;
        }
        const parsed: PatientVerificationInput[] = lines.slice(1).map((line, i) => {
          const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
          return {
            patientId: cols[0] || `PAT-${9100 + i}`,
            patientName: cols[1] || `Patient ${i + 1}`,
            policyNumber: cols[2] || 'MS-10021',
            dob: cols[3] || '1990-01-01',
            insuranceCompany,
            treatmentCategory: cols[4] || 'General Surgery',
            admissionType: (cols[5] as PatientVerificationInput['admissionType']) || 'Cashless',
            hospitalId: 'HOSP-01',
          };
        });
        setRecords(parsed);
        setValidationMsg(`Loaded ${parsed.length} record(s) from ${file.name}.`);
        toast({ title: `Imported ${parsed.length} records`, description: `File: ${file.name}`, variant: 'success' });
      };
      reader.readAsText(file);
    } else {
      toast({
        title: 'Excel file received (demo mode)',
        description: `Loaded ${file.name} preview with sample records. Use CSV for live browser parsing.`,
        variant: 'info',
      });
    }
    e.target.value = '';
  };

  const handleAddPatient = () => {
    if (!newName.trim() || !newPolicy.trim()) {
      toast({ title: 'Enter patient name and policy number', variant: 'warning' });
      return;
    }
    const nextId = `PAT-${9001 + records.length}`;
    setRecords((prev) => [
      ...prev,
      {
        patientId: nextId,
        patientName: newName.trim(),
        policyNumber: newPolicy.trim().toUpperCase(),
        dob: '1989-01-01',
        insuranceCompany,
        treatmentCategory: newTreatment,
        admissionType: 'Cashless',
        hospitalId: 'HOSP-01',
      },
    ]);
    setNewName('');
    setNewPolicy('');
    setValidationMsg(null);
  };

  const handleValidate = () => {
    const missing = records.filter((r) => !r.patientName.trim() || !r.policyNumber.trim());
    if (records.length === 0) {
      setValidationMsg('No patient records queued. Add patients or upload a CSV.');
      return;
    }
    if (missing.length > 0) {
      setValidationMsg(`${missing.length} record(s) are missing required name or policy number.`);
      toast({ title: 'Validation warnings found', variant: 'warning' });
      return;
    }
    setValidationMsg(`All ${records.length} patient records validated and ready for A2A verification.`);
    toast({ title: 'Records valid', description: `${records.length} records ready to verify.`, variant: 'success' });
  };

  const handleVerifyAll = async () => {
    if (records.length === 0) return;
    setProcessing(true);
    setBatch(null);
    setActiveStepIdx(0);

    for (let i = 0; i < AGENT_PIPELINE_LABELS.length; i++) {
      setActiveStepIdx(i);
      await new Promise((r) => setTimeout(r, 220));
    }

    try {
      const res = await verificationService.verifyBulkPatients(
        records,
        insuranceCompany,
        'HOSP-01',
        simulatePartial,
      );
      setBatch(res);
      setActiveStepIdx(AGENT_PIPELINE_LABELS.length);
      await queryClient.invalidateQueries({ queryKey: ['verifications'] });
      await queryClient.invalidateQueries({ queryKey: ['agent-logs'] });
      toast({
        title: `${res.totalRecords} patient records processed`,
        description: `${res.verifiedCount} verified, ${res.additionalInfoCount} info required, ${res.ineligibleCount} expired/out-of-network.`,
        variant: res.failedCount > 0 ? 'warning' : 'success',
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleRetryFailed = async () => {
    if (!batch) return;
    setProcessing(true);
    try {
      const failedIndices = batch.results
        .map((r, i) => (r.verificationReference.startsWith('ERR-') ? i : -1))
        .filter((i) => i >= 0);

      const retriedRows = await Promise.all(
        failedIndices.map((idx) =>
          verificationService.verifySinglePatient({
            ...records[idx],
            insuranceCompany,
            hospitalId: 'HOSP-01',
          }),
        ),
      );

      const updatedResults = [...batch.results];
      failedIndices.forEach((idx, j) => {
        updatedResults[idx] = { ...retriedRows[j], batchId: batch.requestId };
      });

      setBatch({
        ...batch,
        status: 'Completed',
        failedCount: 0,
        verifiedCount: updatedResults.filter(
          (r) => r.verificationStatus === 'Verified' || r.verificationStatus === 'Active',
        ).length,
        additionalInfoCount: updatedResults.filter(
          (r) => r.verificationStatus === 'Additional Information Required' || r.verificationStatus === 'Under Review',
        ).length,
        ineligibleCount: updatedResults.filter(
          (r) => r.verificationStatus === 'Expired' || r.verificationStatus === 'Out of Network',
        ).length,
        results: updatedResults,
      });
      toast({ title: 'Failed records retried successfully', variant: 'success' });
    } finally {
      setProcessing(false);
    }
  };

  const handleExportReport = () => {
    if (!batch) return;
    csvDownload(
      `bulk_verification_${batch.requestId}.csv`,
      batch.results.map((r) => ({
        PatientID: r.patientId,
        PatientName: r.patientName,
        PolicyNumber: r.policyNumber,
        PolicyStatus: r.policyStatus,
        NetworkStatus: r.networkStatus,
        CoverageEligibility: r.coverageEligibility,
        AvailableCoverageINR: r.availableCoverage,
        VerificationStatus: r.verificationStatus,
        Reference: r.verificationReference,
      })),
    );
    toast({ title: 'Report exported', description: `Downloaded bulk_verification_${batch.requestId}.csv`, variant: 'success' });
  };

  const filteredResults = useMemo(() => {
    if (!batch) return [];
    if (statusFilter === 'All') return batch.results;
    return batch.results.filter((r) => r.verificationStatus === statusFilter);
  }, [batch, statusFilter]);

  const resultColumns: ColumnDef<VerificationResult, unknown>[] = useMemo(
    () => [
      {
        accessorKey: 'patientId',
        header: 'Patient ID',
        cell: ({ row }) => <span className="font-mono font-bold text-brand-navy">{row.original.patientId}</span>,
      },
      { accessorKey: 'patientName', header: 'Patient Name' },
      {
        accessorKey: 'policyNumber',
        header: 'Policy Number',
        cell: ({ row }) => <span className="font-mono">{row.original.policyNumber}</span>,
      },
      {
        accessorKey: 'policyStatus',
        header: 'Policy Status',
        cell: ({ row }) => <StatusBadge status={row.original.policyStatus} />,
      },
      {
        accessorKey: 'networkStatus',
        header: 'Network Status',
        cell: ({ row }) => <StatusBadge status={row.original.networkStatus} />,
      },
      {
        accessorKey: 'coverageEligibility',
        header: 'Eligibility',
        cell: ({ row }) => <StatusBadge status={row.original.coverageEligibility} />,
      },
      {
        accessorKey: 'availableCoverage',
        header: 'Available Coverage',
        cell: ({ row }) => <span className="font-bold">{formatINR(row.original.availableCoverage)}</span>,
      },
      {
        accessorKey: 'verificationStatus',
        header: 'Verification Status',
        cell: ({ row }) => <StatusBadge status={row.original.verificationStatus} />,
      },
      {
        id: 'actions',
        header: 'Details',
        enableSorting: false,
        cell: ({ row }) => (
          <Button size="sm" variant="outline" onClick={() => setSelectedDetail(row.original)}>
            View Details
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl ai-gradient p-5 text-white shadow-card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge className="bg-white/20 text-white border-0 mb-2">
            <Sparkles className="h-3 w-3" />
            Core Multi-Agent Demo Flow
          </Badge>
          <h2 className="text-xl font-extrabold sm:text-2xl">Bulk Patient Insurance Verification</h2>
          <p className="mt-1 max-w-2xl text-xs text-blue-100">
            Submit multiple patient records to verify eligibility with the Insurance AI Agent in a
            single coordinated batch. Supports CSV import, validation, partial failure retries, and
            consolidated CSV reporting.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" className="bg-white/10 text-white border-white/30 hover:bg-white/20" onClick={handleDownloadTemplate}>
            <Download className="h-4 w-4" />
            Sample Template
          </Button>
          <Button variant="outline" size="sm" className="bg-white text-brand-navy border-white hover:bg-blue-50" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" />
            Upload CSV / Excel
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {/* Controls & Queue */}
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Verification Batch Queue ({records.length} Patients)</CardTitle>
            <CardDescription>
              Pre-loaded with 10 fictional patients for instant demonstration
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={insuranceCompany}
              onChange={(e) => setInsuranceCompany(e.target.value)}
              className="h-9 w-56 text-xs"
            >
              {INSURANCE_COMPANIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
            <label className="flex items-center gap-1.5 rounded-lg border border-brand-border bg-slate-50 px-2.5 py-2 text-[11px] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={simulatePartial}
                onChange={(e) => setSimulatePartial(e.target.checked)}
              />
              Simulate partial error
            </label>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Manual Add Row */}
          <div className="grid items-end gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-4">
            <div className="space-y-1">
              <Label>Patient Name</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Suresh Babu"
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label>Policy Number</Label>
              <Input
                value={newPolicy}
                onChange={(e) => setNewPolicy(e.target.value)}
                placeholder="e.g., MS-10021"
                className="h-9 text-xs"
              />
            </div>
            <div className="space-y-1">
              <Label>Treatment Category</Label>
              <Select
                value={newTreatment}
                onChange={(e) => setNewTreatment(e.target.value)}
                className="h-9 text-xs"
              >
                {TREATMENT_CATEGORIES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </Select>
            </div>
            <Button type="button" variant="outline" size="sm" className="h-9" onClick={handleAddPatient}>
              <Plus className="h-4 w-4" />
              Add Patient
            </Button>
          </div>

          {/* Queue Table */}
          <div className="max-h-64 overflow-auto rounded-xl border border-brand-border">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-slate-50 border-b border-brand-border text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-3 py-2">Patient ID</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Policy No.</th>
                  <th className="px-3 py-2">Treatment</th>
                  <th className="px-3 py-2">Admission</th>
                  <th className="px-3 py-2 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {records.map((rec, idx) => (
                  <tr key={`${rec.patientId}-${idx}`} className="hover:bg-slate-50">
                    <td className="px-3 py-2 font-mono font-semibold text-brand-navy">{rec.patientId}</td>
                    <td className="px-3 py-2 font-medium">{rec.patientName}</td>
                    <td className="px-3 py-2 font-mono">{rec.policyNumber}</td>
                    <td className="px-3 py-2">{rec.treatmentCategory}</td>
                    <td className="px-3 py-2">{rec.admissionType}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => setRecords((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-status-error"
                        aria-label={`Remove ${rec.patientName}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {validationMsg && (
            <p className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-brand-navy border border-blue-200">
              {validationMsg}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <Button type="button" variant="outline" size="sm" onClick={handleValidate}>
              Validate Records
            </Button>
            <Button
              type="button"
              variant="teal"
              size="lg"
              onClick={handleVerifyAll}
              disabled={processing || records.length === 0}
            >
              {processing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <ShieldCheck className="h-4 w-4" />
              )}
              {processing ? 'Processing A2A Verification...' : `Verify All ${records.length} Patients`}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Processing Pipeline Progress */}
      {(processing || batch) && (
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-bold text-brand-navy">
              Hospital AI Agent → Insurance AI Agent Pipeline
              {batch && <span className="ml-2 font-mono text-brand-teal">{batch.requestId}</span>}
            </h3>
            {batch && <StatusBadge status={batch.status} />}
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
            {AGENT_PIPELINE_LABELS.map((label, i) => {
              const done = activeStepIdx > i || Boolean(batch);
              const active = processing && activeStepIdx === i;
              return (
                <div
                  key={label}
                  className={`rounded-xl border p-3 text-[11px] transition-all ${
                    done
                      ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900'
                      : active
                        ? 'border-brand-blue bg-blue-50 text-brand-navy ring-2 ring-brand-blue/20'
                        : 'border-slate-200 bg-slate-50 text-brand-muted'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold">
                    {done ? (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-status-success" />
                    ) : active ? (
                      <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-brand-blue" />
                    ) : (
                      <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300" />
                    )}
                    <span>Step {i + 1}</span>
                  </div>
                  <p className="mt-1 font-medium leading-snug">{label}</p>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* Results Summary & Table */}
      {batch && (
        <div className="space-y-5 animate-fade-in">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Total Patients"
              value={batch.totalRecords}
              subtitle={`${batch.totalRecords} records submitted`}
              icon={FileSpreadsheet}
              tone="navy"
            />
            <StatCard
              title="Successfully Verified"
              value={batch.verifiedCount}
              subtitle="Eligible or active cover"
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              title="Info Required / Review"
              value={batch.additionalInfoCount}
              subtitle={batch.failedCount > 0 ? `${batch.failedCount} failed record(s)` : 'Clinical/renewal query'}
              icon={AlertTriangle}
              tone="warning"
            />
            <StatCard
              title="Ineligible / Expired"
              value={batch.ineligibleCount}
              subtitle="Expired or out-of-network"
              icon={XCircle}
              tone="error"
            />
          </div>

          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle>Consolidated Verification Report — {batch.requestId}</CardTitle>
                <CardDescription>
                  {batch.totalRecords} patient records submitted for verification. Active policy does
                  not guarantee treatment approval.
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                {batch.failedCount > 0 && (
                  <Button variant="destructive" size="sm" onClick={handleRetryFailed} disabled={processing}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry {batch.failedCount} Failed
                  </Button>
                )}
                <Button variant="navy" size="sm" onClick={handleExportReport}>
                  <Download className="h-3.5 w-3.5" />
                  Export CSV Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <DataTable
                data={filteredResults}
                columns={resultColumns}
                pageSize={10}
                searchPlaceholder="Search patient name, ID, or policy..."
                toolbarExtra={
                  <Select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-9 w-52 text-xs"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Verified">Verified</option>
                    <option value="Active">Active</option>
                    <option value="Additional Information Required">Additional Info Required</option>
                    <option value="Under Review">Under Review</option>
                    <option value="Expired">Expired</option>
                    <option value="Out of Network">Out of Network</option>
                  </Select>
                }
              />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Row Detail Dialog */}
      <Dialog open={Boolean(selectedDetail)} onOpenChange={(o) => !o && setSelectedDetail(null)}>
        <DialogContent maxWidthClass="max-w-lg">
          {selectedDetail && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <DialogTitle>{selectedDetail.patientName}</DialogTitle>
                  <StatusBadge status={selectedDetail.verificationStatus} />
                </div>
                <DialogDescription>
                  {selectedDetail.patientId} • Policy {selectedDetail.policyNumber} • Ref{' '}
                  {selectedDetail.verificationReference}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5">
                  <div><p className="text-brand-muted">Policy Status</p><p className="font-bold">{selectedDetail.policyStatus}</p></div>
                  <div><p className="text-brand-muted">Validity</p><p className="font-semibold">{selectedDetail.policyValidity}</p></div>
                  <div><p className="text-brand-muted">Sum Insured</p><p className="font-bold">{formatINR(selectedDetail.sumInsured)}</p></div>
                  <div><p className="text-brand-muted">Available Cover</p><p className="font-bold text-brand-teal">{formatINR(selectedDetail.availableCoverage)}</p></div>
                </div>
                <p><strong>Assessment Note:</strong> {selectedDetail.note}</p>
                {selectedDetail.additionalRequirements.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-amber-900">
                    <p className="font-bold mb-1">Required Follow-ups</p>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {selectedDetail.additionalRequirements.map((r) => <li key={r}>{r}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
