import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  MessageSquareCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { patientService } from '@/services/api/patientService';
import { billingService } from '@/services/api/billingService';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import { claimService } from '@/services/api/claimService';
import { agentService } from '@/services/api/assistantService';
import type { HospitalPatient } from '@/types/patient';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/context/NotificationContext';
import { formatINR } from '@/utils/currency';
import { formatDate, formatTimeAgo } from '@/utils/dates';

export const HospitalDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { setActivePatientContext } = useNotifications();

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ['hospital-patients'],
    queryFn: () => patientService.getPatients(),
  });
  const { data: bills = [] } = useQuery({
    queryKey: ['hospital-bills'],
    queryFn: () => billingService.getBills(),
  });
  const { data: requests = [] } = useQuery({
    queryKey: ['hospital-requests'],
    queryFn: () => hospitalRequestService.getHospitalRequests(),
  });
  const { data: claims = [] } = useQuery({
    queryKey: ['claims', 'hospital'],
    queryFn: () => claimService.getClaims(),
  });
  const { data: logs = [] } = useQuery({
    queryKey: ['agent-logs'],
    queryFn: () => agentService.getActivityLogs(),
  });

  if (isLoading) return <LoadingSkeleton />;

  const admittedCount = patients.filter(
    (p) => p.admissionStatus === 'Admitted' || p.admissionStatus === 'Emergency',
  ).length;
  const awaitingVerif = patients.filter(
    (p) => p.verificationStatus === 'Not Verified' || p.verificationStatus === 'Pending',
  ).length;
  const verifiedPolicies = patients.filter((p) => p.verificationStatus === 'Verified').length;
  const pendingCashless = requests.filter(
    (r) =>
      (r.requestType === 'Cashless Eligibility' || r.requestType === 'Pre-Authorization') &&
      !['Approved', 'Rejected', 'Completed'].includes(r.requestStatus),
  ).length;
  const pendingClaims = claims.filter((c) => c.status === 'Under Review' || c.status === 'Submitted').length;
  const totalBillAmount = bills.reduce((sum, b) => sum + b.totalAmount, 0);

  const handleAskAIForPatient = (patient: HospitalPatient) => {
    setActivePatientContext({
      patientId: patient.id,
      patientName: patient.name,
      policyNumber: patient.policyNumber,
      hospitalId: patient.hospitalId,
      hospitalName: patient.hospitalName,
      insuranceCompany: patient.insuranceCompany,
      treatment: patient.treatment,
    });
    navigate(`/hospital/assistant?patientId=${patient.id}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl bg-gradient-to-r from-[#0A4D68] to-[#0D9488] p-5 text-white shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
            System A • Independent Hospital Management System
          </p>
          <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight">
            NovaCare Hospital — TPA &amp; Nurse Dashboard
          </h2>
          <p className="text-xs text-teal-100 mt-0.5">
            Hospital ID: HOSP-01 • Communicate with MediSure AI directly through your Hospital AI Agent (Demo Mode).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            className="bg-white text-[#0A4D68] hover:bg-teal-50 font-bold"
            onClick={() => handleAskAIForPatient(patients[0])}
          >
            <Sparkles className="h-4 w-4 text-teal-600" />
            Ask AI for PAT1001
          </Button>
          <Button asChild size="sm" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20">
            <Link to="/hospital/bulk-verification">
              <FileSpreadsheet className="h-4 w-4" />
              Bulk Verify
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <StatCard title="Registered Patients" value={patients.length} icon={Users} tone="navy" />
        <StatCard title="Currently Admitted" value={admittedCount} icon={Clock} tone="teal" />
        <StatCard title="Awaiting Verification" value={awaitingVerif} icon={ShieldCheck} tone="warning" />
        <StatCard title="Verified Policies" value={verifiedPolicies} icon={ShieldCheck} tone="success" />
        <StatCard title="Pending Cashless" value={pendingCashless} icon={ClipboardCheck} tone="blue" />
        <StatCard title="Pending Claims" value={pendingClaims} icon={FileCheck2} tone="warning" />
        <StatCard title="Hospital Bills" value={formatINR(totalBillAmount, true)} subtitle={`${bills.length} bills`} icon={Receipt} tone="navy" />
      </div>

      {/* Featured Demo Action Bar */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Quick Nurse &amp; TPA Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 grid-cols-2 sm:grid-cols-6">
          {[
            { label: 'Patients', to: '/hospital/patients', icon: Users },
            { label: 'Hospital Bills', to: '/hospital/bills', icon: Receipt },
            { label: 'Verify Insurance', to: '/hospital/verification', icon: ShieldCheck },
            { label: 'Bulk Verify', to: '/hospital/bulk-verification', icon: FileSpreadsheet },
            { label: 'Cashless Req', to: '/hospital/pre-authorization', icon: ClipboardCheck },
            { label: 'Agent Comm', to: '/hospital/communication', icon: MessageSquareCode },
          ].map((a) => {
            const Icon = a.icon;
            return (
              <Link
                key={a.label}
                to={a.to}
                className="flex flex-col items-center justify-center rounded-xl border border-brand-border bg-teal-50/30 p-3 text-center text-xs font-semibold text-[#0A4D68] transition-all hover:border-teal-400 hover:bg-teal-50"
              >
                <Icon className="h-5 w-5 text-brand-teal" />
                <span className="mt-1.5">{a.label}</span>
              </Link>
            );
          })}
        </CardContent>
      </Card>

      {/* Main Patient Table + Feeds */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Admitted Patients &amp; Insurance Status</CardTitle>
              <CardDescription>Click &ldquo;Ask AI&rdquo; to launch Hospital AI Agent with patient context</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/hospital/patients">View All Patients</Link>
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-border text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="py-2.5 pr-3">Patient ID</th>
                  <th className="py-2.5 pr-3">Name</th>
                  <th className="py-2.5 pr-3">Admission</th>
                  <th className="py-2.5 pr-3">Policy</th>
                  <th className="py-2.5 pr-3">Verification</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.slice(0, 6).map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-mono font-bold text-[#0A4D68]">
                      <Link to={`/hospital/patients/${p.id}`} className="hover:underline">
                        {p.id}
                      </Link>
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-brand-text">
                      {p.name}
                      <span className="block text-[10px] font-normal text-brand-muted line-clamp-1">
                        {p.treatment}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-brand-muted">{formatDate(p.admissionDate)}</td>
                    <td className="py-2.5 pr-3 font-mono">{p.policyNumber}</td>
                    <td className="py-2.5 pr-3"><StatusBadge status={p.verificationStatus} /></td>
                    <td className="py-2.5 text-right">
                      <Button size="sm" variant="teal" className="h-7 px-2 text-[11px]" onClick={() => handleAskAIForPatient(p)}>
                        <Sparkles className="h-3 w-3" />
                        Ask AI
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Insurance &amp; Agent Responses</CardTitle>
            <CardDescription>Hospital AI ↔ Insurance AI (Demo Mode)</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {requests.slice(0, 4).map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold text-teal-700">{r.requestId}</span>
                  <span className="text-[10px] text-slate-400">{formatTimeAgo(r.updatedAt)}</span>
                </div>
                <p className="mt-1 font-bold text-brand-text">
                  {r.patientName} • {r.requestType}
                </p>
                <p className="mt-0.5 text-[11px] text-brand-muted line-clamp-2">{r.agentSummary}</p>
                <div className="mt-2"><StatusBadge status={r.requestStatus} /></div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Agent Activity Strip */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Agent Activity Log</CardTitle>
            <CardDescription>Latest operational events without exposing private reasoning</CardDescription>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link to="/hospital/communication">Open Communication Log</Link>
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {logs.slice(0, 3).map((l) => (
            <div key={l.id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-bold text-brand-navy">{l.traceId}</span>
                <StatusBadge status={l.toolStatus} />
              </div>
              <p className="mt-1.5 font-semibold text-brand-text">{l.sourceAgent} → {l.targetAgent}</p>
              <p className="mt-0.5 text-[11px] text-brand-muted">{l.summary}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
