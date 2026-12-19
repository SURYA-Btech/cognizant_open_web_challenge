import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Info, Loader2, ShieldCheck } from 'lucide-react';
import { verificationService } from '@/services/api/verificationService';
import { patientService } from '@/services/api/patientService';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import type { PatientVerificationInput, VerificationResult } from '@/types/verification';
import { INSURANCE_COMPANIES, TREATMENT_CATEGORIES } from '@/utils/constants';
import { formatINR } from '@/utils/currency';
import { formatDateTime } from '@/utils/dates';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import { useToast } from '@/context/ToastContext';

export const PatientVerification: React.FC = () => {
  const [params] = useSearchParams();
  const patientIdParam = params.get('patientId');
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: patients = [] } = useQuery({
    queryKey: ['hospital-patients'],
    queryFn: () => patientService.getPatients(),
  });

  const [form, setForm] = useState<PatientVerificationInput>({
    patientId: 'PAT1001',
    patientName: 'Aarav Kumar',
    policyNumber: 'POL1001',
    dob: '1992-03-14',
    insuranceCompany: INSURANCE_COMPANIES[0],
    treatmentCategory: 'Cardiology',
    admissionType: 'Cashless',
    hospitalId: 'HOSP-01',
  });

  useEffect(() => {
    if (!patientIdParam || patients.length === 0) return;
    const match = patients.find((p) => p.id.toUpperCase() === patientIdParam.toUpperCase());
    if (match) {
      setForm({
        patientId: match.id,
        patientName: match.name,
        policyNumber: match.policyNumber,
        dob: match.dob,
        insuranceCompany: INSURANCE_COMPANIES[0],
        treatmentCategory: match.treatmentCategory,
        admissionType: 'Cashless',
        hospitalId: match.hospitalId,
      });
    }
  }, [patientIdParam, patients]);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.patientName.trim() || !form.policyNumber.trim()) {
      toast({ title: 'Missing details', description: 'Patient name and policy number are required.', variant: 'error' });
      return;
    }
    setLoading(true);
    try {
      const res = await verificationService.verifySinglePatient(form);
      await hospitalRequestService.submitHospitalRequest({
        patientId: form.patientId,
        patientName: form.patientName,
        policyNumber: form.policyNumber,
        requestType: 'Policy Verification',
        treatmentDescription: `${form.treatmentCategory} (${form.admissionType})`,
        verificationReference: res.verificationReference,
      });
      setResult(res);
      await queryClient.invalidateQueries({ queryKey: ['verifications'] });
      await queryClient.invalidateQueries({ queryKey: ['hospital-requests'] });
      toast({
        title: 'Verification completed',
        description: `Reference ${res.verificationReference}: ${res.verificationStatus}`,
        variant: res.coverageEligibility === 'Eligible' ? 'success' : 'warning',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Individual Patient Verification</h2>
        <p className="text-xs text-brand-muted">
          Verify policy status, available sum insured, and network eligibility. Active policy status
          does not automatically guarantee treatment approval.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Verification Request Form</CardTitle>
            <CardDescription>Try MS-10051 (Active), MS-10039 (Expired), MS-10036 (Renewal)</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="v-pat-id">Patient Reference ID</Label>
                  <Input
                    id="v-pat-id"
                    value={form.patientId}
                    onChange={(e) => setForm({ ...form, patientId: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="v-hosp-id">Hospital ID</Label>
                  <Input
                    id="v-hosp-id"
                    value={form.hospitalId}
                    onChange={(e) => setForm({ ...form, hospitalId: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="v-name">Patient Name</Label>
                <Input
                  id="v-name"
                  value={form.patientName}
                  onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="v-policy">Policy Number</Label>
                  <Input
                    id="v-policy"
                    value={form.policyNumber}
                    onChange={(e) => setForm({ ...form, policyNumber: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="v-dob">Date of Birth</Label>
                  <Input
                    id="v-dob"
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label htmlFor="v-insurer">Insurance Company</Label>
                <Select
                  id="v-insurer"
                  value={form.insuranceCompany}
                  onChange={(e) => setForm({ ...form, insuranceCompany: e.target.value })}
                >
                  {INSURANCE_COMPANIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="v-treat">Treatment Category</Label>
                  <Select
                    id="v-treat"
                    value={form.treatmentCategory}
                    onChange={(e) => setForm({ ...form, treatmentCategory: e.target.value })}
                  >
                    {TREATMENT_CATEGORIES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="v-adm">Admission Type</Label>
                  <Select
                    id="v-adm"
                    value={form.admissionType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        admissionType: e.target.value as PatientVerificationInput['admissionType'],
                      })
                    }
                  >
                    <option value="Cashless">Cashless</option>
                    <option value="Planned">Planned</option>
                    <option value="Emergency">Emergency</option>
                    <option value="Day Care">Day Care</option>
                  </Select>
                </div>
              </div>

              <Button type="submit" variant="teal" size="lg" className="w-full" disabled={loading}>
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                {loading ? 'Contacting Insurance Agent...' : 'Verify Insurance'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Verification Result</CardTitle>
            <CardDescription>
              {result
                ? `Ref: ${result.verificationReference} • Checked ${formatDateTime(result.checkedAt)}`
                : 'Submit the form to receive a structured eligibility report'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!result ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 py-14 text-center text-xs text-brand-muted">
                <ShieldCheck className="h-10 w-10 text-slate-300 mb-2" />
                <p className="font-semibold text-brand-text">No active verification result</p>
                <p className="mt-1 max-w-sm">
                  Results include policy status, validity, available coverage, network status,
                  waiting periods, exclusions, and required follow-ups.
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div>
                    <p className="text-sm font-extrabold text-brand-navy">
                      {result.patientName} ({result.patientId})
                    </p>
                    <p className="text-brand-muted font-mono">
                      {result.policyNumber} • {result.insuranceCompany}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <StatusBadge status={result.verificationStatus} />
                    <StatusBadge status={result.networkStatus} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-[11px] text-brand-muted">Policy Status</p>
                    <p className="mt-1 font-bold text-brand-text">{result.policyStatus}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-[11px] text-brand-muted">Validity</p>
                    <p className="mt-1 font-semibold text-brand-text">{result.policyValidity}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-[11px] text-brand-muted">Sum Insured</p>
                    <p className="mt-1 font-bold text-brand-navy">{formatINR(result.sumInsured)}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3">
                    <p className="text-[11px] text-brand-muted">Available Cover</p>
                    <p className="mt-1 font-bold text-brand-teal">
                      {formatINR(result.availableCoverage)}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-3 flex items-start gap-2 text-brand-navy">
                  <Info className="h-4 w-4 shrink-0 mt-0.5 text-brand-blue" />
                  <div>
                    <p className="font-bold">Eligibility: {result.coverageEligibility}</p>
                    <p className="mt-0.5">{result.note}</p>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 p-3.5">
                    <p className="font-bold text-brand-navy mb-1.5">Applicable Waiting Periods</p>
                    <ul className="space-y-1 text-brand-muted">
                      {result.applicableWaitingPeriods.map((w) => (
                        <li key={w} className="flex items-start gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-brand-teal mt-0.5" />
                          <span>{w}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-3.5">
                    <p className="font-bold text-brand-navy mb-1.5">Relevant Exclusions</p>
                    <ul className="list-disc pl-4 space-y-1 text-brand-muted">
                      {result.relevantExclusions.map((ex) => (
                        <li key={ex}>{ex}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {result.additionalRequirements.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                    <p className="flex items-center gap-1.5 font-bold text-amber-900">
                      <AlertTriangle className="h-4 w-4 text-status-warning" />
                      Additional Requirements
                    </p>
                    <ul className="mt-1 list-disc pl-5 text-amber-900/90 space-y-0.5">
                      {result.additionalRequirements.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="text-[11px] text-brand-muted">
                  Disclaimer: An active policy verification does not constitute treatment approval.
                  Submit a Cashless Pre-Authorization request for insurer clinical review.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
