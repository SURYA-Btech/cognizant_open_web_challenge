import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { verificationService } from '@/services/api/verificationService';
import { authorizationService } from '@/services/api/hospitalService';
import { claimService } from '@/services/api/claimService';
import { agentService } from '@/services/api/assistantService';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/context/NotificationContext';
import { formatINR } from '@/utils/currency';
import { formatTimeAgo } from '@/utils/dates';

export const HospitalDashboard: React.FC = () => {
  const { setAssistantOpen } = useNotifications();

  const { data: verifications = [], isLoading: vLoading } = useQuery({
    queryKey: ['verifications'],
    queryFn: () => verificationService.getRecentVerifications(),
  });
  const { data: preAuths = [] } = useQuery({
    queryKey: ['pre-auths'],
    queryFn: () => authorizationService.getPreAuthorizations(),
  });
  const { data: claims = [] } = useQuery({
    queryKey: ['claims', 'hospital'],
    queryFn: () => claimService.getClaims(),
  });
  const { data: logs = [] } = useQuery({
    queryKey: ['agent-logs'],
    queryFn: () => agentService.getActivityLogs(),
  });

  if (vLoading) return <LoadingSkeleton />;

  const verifiedCount = verifications.filter(
    (v) => v.verificationStatus === 'Verified' || v.verificationStatus === 'Active',
  ).length;
  const pendingVerif = verifications.filter(
    (v) => v.verificationStatus === 'Under Review' || v.verificationStatus === 'Additional Information Required',
  ).length;
  const pendingPreAuth = preAuths.filter(
    (p) => !['Authorized', 'Not Authorized'].includes(p.status),
  ).length;
  const claimsReview = claims.filter((c) => c.status === 'Under Review' || c.status === 'Submitted').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-brand-navy">
            NovaCare Multispeciality — TPA Command Centre
          </h2>
          <p className="text-xs text-brand-muted">
            Hospital ID: HOSP-01 • Real-time mock eligibility verification, pre-authorization, and A2A coordination.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="teal" size="sm">
            <Link to="/hospital/bulk-verification">
              <FileSpreadsheet className="h-4 w-4" />
              Bulk Verify 10 Patients
            </Link>
          </Button>
          <Button variant="ai" size="sm" onClick={() => setAssistantOpen(true)}>
            <Sparkles className="h-4 w-4" />
            Ask Insurance AI
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Patients Verified"
          value={verifiedCount}
          subtitle={`${verifications.length} total checked`}
          icon={ShieldCheck}
          tone="success"
        />
        <StatCard
          title="Pending Verifications"
          value={pendingVerif}
          subtitle="Info or review required"
          icon={Clock}
          tone="warning"
        />
        <StatCard
          title="Pending Pre-Auths"
          value={pendingPreAuth}
          subtitle={`${preAuths.length} active requests`}
          icon={ClipboardCheck}
          tone="blue"
        />
        <StatCard
          title="Claims Under Review"
          value={claimsReview}
          subtitle="Awaiting insurer assessment"
          icon={FileCheck2}
          tone="navy"
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Hospital Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 grid-cols-2 sm:grid-cols-5">
          {[
            { label: 'Verify Patient', to: '/hospital/verification', icon: ShieldCheck },
            { label: 'Bulk Verification', to: '/hospital/bulk-verification', icon: FileSpreadsheet },
            { label: 'Cashless Pre-Auth', to: '/hospital/pre-authorization', icon: ClipboardCheck },
            { label: 'Submit Claim', to: '/hospital/claims', icon: FileCheck2 },
            { label: 'Agent Comm', to: '/hospital/communication', icon: MessageSquareCode },
          ].map((a) => {
            const Icon = a.icon;
            return (
              <Link
                key={a.label}
                to={a.to}
                className="flex flex-col items-center justify-center rounded-xl border border-brand-border bg-slate-50/70 p-3.5 text-center text-xs font-semibold text-brand-text transition-all hover:border-brand-teal hover:bg-teal-50/50"
              >
                <Icon className="h-5 w-5 text-brand-teal" />
                <span className="mt-2">{a.label}</span>
              </Link>
            );
          })}
        </CardContent>
      </Card>

      {/* Recent Verifications & Pending Pre-Auths */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Patient Verifications</CardTitle>
              <CardDescription>Latest policy eligibility responses received</CardDescription>
            </div>
            <Button asChild size="sm" variant="outline">
              <Link to="/hospital/bulk-verification">Open Bulk Table</Link>
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="py-2.5 pr-3">Patient</th>
                  <th className="py-2.5 pr-3">Policy</th>
                  <th className="py-2.5 pr-3">Treatment</th>
                  <th className="py-2.5 pr-3">Available Cover</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {verifications.slice(0, 6).map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50">
                    <td className="py-2.5 pr-3 font-semibold text-brand-text">
                      {v.patientName}
                      <span className="block font-mono text-[10px] font-normal text-brand-muted">
                        {v.patientId}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 font-mono">{v.policyNumber}</td>
                    <td className="py-2.5 pr-3">{v.treatmentCategory}</td>
                    <td className="py-2.5 pr-3 font-bold text-brand-navy">
                      {formatINR(v.availableCoverage)}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge status={v.verificationStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Agent Communication Feed</CardTitle>
            <CardDescription>Hospital AI ↔ Insurance AI events</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {logs.slice(0, 4).map((l) => (
              <div key={l.id} className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold text-brand-teal">{l.traceId}</span>
                  <span className="text-[10px] text-slate-400">{formatTimeAgo(l.timestamp)}</span>
                </div>
                <p className="mt-1 font-bold text-brand-text">{l.requestType}</p>
                <p className="mt-0.5 text-[11px] text-brand-muted">{l.summary}</p>
                <div className="mt-2">
                  <StatusBadge status={l.toolStatus} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Pending Cashless Pre-Auths */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Cashless Pre-Authorization Queue</CardTitle>
            <CardDescription>Track authorization requests awaiting insurer confirmation</CardDescription>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link to="/hospital/pre-authorization">Manage Pre-Auths</Link>
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {preAuths.slice(0, 4).map((pa) => (
            <div key={pa.id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-brand-navy">{pa.referenceNumber}</span>
                <StatusBadge status={pa.status} />
              </div>
              <p className="mt-2 font-bold text-brand-text">{pa.patientName}</p>
              <p className="text-[11px] text-brand-muted">
                {pa.policyNumber} • {pa.treatmentCategory}
              </p>
              <p className="mt-2 font-bold text-brand-teal">
                Est: {formatINR(pa.estimatedCost)}
                {pa.authorizedAmount !== undefined && (
                  <span className="block text-emerald-700 font-semibold">
                    Auth: {formatINR(pa.authorizedAmount)}
                  </span>
                )}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
