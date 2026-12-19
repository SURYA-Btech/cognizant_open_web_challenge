import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Receipt,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  User,
} from 'lucide-react';
import { patientService } from '@/services/api/patientService';
import { billingService } from '@/services/api/billingService';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import { claimService } from '@/services/api/claimService';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/context/NotificationContext';
import { formatINR } from '@/utils/currency';
import { formatDate, formatDateTime } from '@/utils/dates';

export const PatientDetails: React.FC = () => {
  const { patientId = 'PAT1001' } = useParams();
  const navigate = useNavigate();
  const { setActivePatientContext } = useNotifications();

  const { data: patient, isLoading, isError } = useQuery({
    queryKey: ['hospital-patient', patientId],
    queryFn: () => patientService.getPatientById(patientId),
  });
  const { data: bills = [] } = useQuery({
    queryKey: ['hospital-bills', patientId],
    queryFn: () => billingService.getBills(patientId),
  });
  const { data: docs = [] } = useQuery({
    queryKey: ['medical-docs', patientId],
    queryFn: () => patientService.getDocuments(patientId),
  });
  const { data: allRequests = [] } = useQuery({
    queryKey: ['hospital-requests'],
    queryFn: () => hospitalRequestService.getHospitalRequests(),
  });
  const { data: claims = [] } = useQuery({
    queryKey: ['claims'],
    queryFn: () => claimService.getClaims(),
  });

  if (isLoading) return <LoadingSkeleton />;
  if (isError || !patient) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm font-bold text-brand-navy">Patient {patientId} not found</p>
        <Button asChild variant="outline" size="sm" className="mt-4">
          <Link to="/hospital/patients">Back to Patients</Link>
        </Button>
      </Card>
    );
  }

  const patientRequests = allRequests.filter((r) => r.patientId === patient.id);
  const patientClaims = claims.filter(
    (c) => c.policyNumber === patient.policyNumber || c.customerName === patient.name,
  );

  const handleAskHospitalAI = () => {
    setActivePatientContext({
      patientId: patient.id,
      patientName: patient.name,
      policyNumber: patient.policyNumber,
      hospitalId: patient.hospitalId,
      hospitalName: patient.hospitalName,
      insuranceCompany: patient.insuranceCompany,
      treatment: patient.treatment,
      billNumber: bills[0]?.billNumber,
    });
    navigate(`/hospital/assistant?patientId=${patient.id}`);
  };

  return (
    <div className="space-y-6">
      <Link
        to="/hospital/patients"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-[#0A4D68]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Patient Registry
      </Link>

      {/* Patient Hero Header */}
      <Card className="overflow-hidden border-teal-200">
        <div className="bg-gradient-to-r from-[#0A4D68] to-[#0D9488] p-6 text-white">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
                <User className="h-7 w-7 text-white" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-white/20 px-2 py-0.5 font-mono text-xs font-bold">
                    {patient.id}
                  </span>
                  <StatusBadge status={patient.admissionStatus} />
                  <StatusBadge status={patient.verificationStatus} />
                </div>
                <h2 className="mt-1.5 text-2xl font-extrabold">{patient.name}</h2>
                <p className="text-xs text-teal-100">
                  {patient.age} yrs • {patient.gender} • Admitted {formatDate(patient.admissionDate)} •{' '}
                  {patient.ward} ({patient.bedNumber})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                className="bg-white text-[#0A4D68] hover:bg-teal-50 font-bold"
                onClick={handleAskHospitalAI}
              >
                <Sparkles className="h-4 w-4 text-teal-600" />
                Ask Hospital AI Agent
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="border-white/40 bg-white/10 text-white hover:bg-white/20"
                onClick={() => navigate(`/hospital/verification?patientId=${patient.id}`)}
              >
                <ShieldCheck className="h-4 w-4" />
                Verify Insurance
              </Button>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex flex-wrap items-center gap-2 border-t border-teal-100 bg-teal-50/40 px-6 py-3">
          <Button size="sm" variant="outline" onClick={() => navigate(`/hospital/bills?patientId=${patient.id}`)}>
            <Receipt className="h-3.5 w-3.5" />
            View Hospital Bill
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate(`/hospital/pre-authorization?patientId=${patient.id}`)}>
            <ClipboardCheck className="h-3.5 w-3.5" />
            Submit Cashless Request
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate(`/hospital/claims?patientId=${patient.id}`)}>
            <FileCheck2 className="h-3.5 w-3.5" />
            Submit Claim
          </Button>
        </div>
      </Card>

      {/* Clinical & Policy Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-brand-teal" />
              Admission & Treatment Details
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-xs sm:grid-cols-2">
            <div><p className="text-brand-muted">Treatment</p><p className="font-bold text-brand-text">{patient.treatment}</p></div>
            <div><p className="text-brand-muted">Category</p><p className="font-semibold">{patient.treatmentCategory}</p></div>
            <div><p className="text-brand-muted">Assigned Doctor</p><p className="font-semibold">{patient.assignedDoctor}</p></div>
            <div><p className="text-brand-muted">Contact Phone</p><p className="font-semibold">{patient.phone}</p></div>
            <div><p className="text-brand-muted">Hospital</p><p className="font-semibold">{patient.hospitalName}</p></div>
            <div><p className="text-brand-muted">Ward / Bed</p><p className="font-semibold">{patient.ward} • {patient.bedNumber}</p></div>
            {patient.notes && (
              <div className="sm:col-span-2 rounded-lg bg-slate-50 p-3 text-brand-muted">
                <strong className="text-brand-text">Nurse Note:</strong> {patient.notes}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-blue" />
                Insurance Policy Summary
              </CardTitle>
              <CardDescription>{patient.insuranceCompany}</CardDescription>
            </div>
            <StatusBadge status={patient.policyStatus} />
          </CardHeader>
          <CardContent className="space-y-4 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div><p className="text-brand-muted">Policy Number</p><p className="font-mono font-bold text-brand-navy">{patient.policyNumber}</p></div>
              <div><p className="text-brand-muted">Cashless Eligibility</p><Badge variant={patient.cashlessEligible ? 'success' : 'error'}>{patient.cashlessEligible ? 'Eligible' : 'Not Eligible'}</Badge></div>
              <div><p className="text-brand-muted">Total Coverage</p><p className="font-bold text-brand-navy">{formatINR(patient.totalCoverage)}</p></div>
              <div><p className="text-brand-muted">Used Coverage</p><p className="font-semibold text-amber-700">{formatINR(patient.usedCoverage)}</p></div>
              <div><p className="text-brand-muted">Remaining Coverage</p><p className="text-base font-extrabold text-brand-teal">{formatINR(patient.remainingCoverage)}</p></div>
              <div>
                <p className="text-brand-muted">Last Verified</p>
                <p className="font-semibold">
                  {patient.lastVerifiedAt ? formatDateTime(patient.lastVerifiedAt) : 'Not verified yet'}
                </p>
              </div>
            </div>
            {patient.lastVerificationRef && (
              <p className="rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2 text-[11px] text-brand-navy">
                Latest Verification Ref: <strong className="font-mono">{patient.lastVerificationRef}</strong>
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Hospital Bills & Medical Documents */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Hospital Bills ({bills.length})</CardTitle>
              <CardDescription>Estimated vs approved insurance coverage</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to={`/hospital/bills?patientId=${patient.id}`}>Manage Bills</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {bills.length === 0 ? (
              <p className="text-brand-muted">No hospital bills generated yet for this patient.</p>
            ) : (
              bills.map((b) => (
                <div key={b.id} className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#0A4D68]">{b.billNumber}</span>
                    <StatusBadge status={b.claimStatus} />
                  </div>
                  <p className="mt-1 font-medium">{b.treatmentDescription}</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-2">
                    <div><p className="text-[10px] text-brand-muted">Total</p><p className="font-bold">{formatINR(b.totalAmount)}</p></div>
                    <div><p className="text-[10px] text-brand-muted">Est. Cover</p><p className="font-bold text-teal-700">{formatINR(b.estimatedInsuranceCoverage)}</p></div>
                    <div><p className="text-[10px] text-brand-muted">Est. Payable</p><p className="font-bold">{formatINR(b.estimatedPatientPayable)}</p></div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Medical Documents ({docs.length})</CardTitle>
            <CardDescription>Uploaded metadata (demo mode — no real PHI stored)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {docs.length === 0 ? (
              <p className="text-brand-muted">No documents attached yet.</p>
            ) : (
              docs.map((d) => (
                <div key={d.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="h-4 w-4 shrink-0 text-brand-blue" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-brand-text">{d.name}</p>
                      <p className="text-[10px] text-brand-muted">
                        {d.category} • {d.size} • {formatDate(d.uploadedDate)}
                      </p>
                    </div>
                  </div>
                  <Badge variant="default">{d.category}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Request & Claim History */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Verification & Cashless Request History ({patientRequests.length})</CardTitle>
            <CardDescription>Synced live with MediSure AI Insurance Requests</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {patientRequests.length === 0 ? (
              <p className="text-brand-muted">No insurance requests sent yet. Click &ldquo;Ask Hospital AI Agent&rdquo; to verify.</p>
            ) : (
              patientRequests.map((r) => (
                <div key={r.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-brand-navy">{r.requestId}</span>
                    <StatusBadge status={r.requestStatus} />
                  </div>
                  <p className="mt-1 font-semibold">{r.requestType}</p>
                  <p className="text-[11px] text-brand-muted">{r.agentSummary}</p>
                  {r.reviewRemarks && (
                    <p className="mt-1.5 rounded bg-blue-50 px-2 py-1 text-[11px] text-brand-navy">
                      <strong>Insurance Remarks:</strong> {r.reviewRemarks}
                    </p>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Claim History ({patientClaims.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {patientClaims.length === 0 ? (
              <p className="text-brand-muted">No claims submitted for this patient yet.</p>
            ) : (
              patientClaims.map((c) => (
                <div key={c.id} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-brand-navy">{c.claimNumber}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="mt-1">{c.claimType} • {formatINR(c.claimAmount)}</p>
                  <p className="text-[10px] text-brand-muted">Submitted {formatDate(c.submittedDate)}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
