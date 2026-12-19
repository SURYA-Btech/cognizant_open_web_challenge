import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  IndianRupee,
  Inbox,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { customerService } from '@/services/api/customerService';
import { usePolicies } from '@/hooks/usePolicies';
import { useClaims } from '@/hooks/useClaims';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import { adminService } from '@/services/api/corporateService';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatINR } from '@/utils/currency';
import { formatDateTime } from '@/utils/dates';

const COLORS = ['#0A1F44', '#2563EB', '#0D9488', '#D97706', '#DC2626', '#64748B'];

export const AdminDashboard: React.FC = () => {
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customerService.getAll(),
  });
  const { data: policies = [] } = usePolicies();
  const { data: claims = [] } = useClaims();
  const { data: hospitalRequests = [] } = useQuery({
    queryKey: ['insurance-hospital-requests'],
    queryFn: () => hospitalRequestService.getInsuranceHospitalRequests(),
  });
  const { data: fraudAlerts = [] } = useQuery({
    queryKey: ['fraud-alerts'],
    queryFn: () => hospitalRequestService.getFraudAlerts(),
  });
  const { data: analytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => adminService.getAnalytics(),
  });

  if (isLoading || !analytics) return <LoadingSkeleton />;

  const activePolicies = policies.filter((p) => p.status === 'Active' || p.status === 'Expiring Soon').length;
  const pendingClaims = claims.filter((c) => !['Settlement Completed', 'Approved', 'Rejected'].includes(c.status)).length;
  const approvedClaims = claims.filter((c) => ['Approved', 'Settlement Completed'].includes(c.status)).length;
  const rejectedClaims = claims.filter((c) => c.status === 'Rejected').length;
  const pendingCashlessReqs = hospitalRequests.filter(
    (r) =>
      (r.requestType === 'Cashless Eligibility' || r.requestType === 'Pre-Authorization') &&
      !['Approved', 'Rejected', 'Completed'].includes(r.requestStatus),
  ).length;
  const openFraudAlerts = fraudAlerts.filter((a) => a.status === 'Open' || a.status === 'Under Investigation').length;
  const totalSettlement = claims
    .filter((c) => ['Approved', 'Settlement Completed', 'Partially Approved'].includes(c.status))
    .reduce((sum, c) => sum + (c.approvedAmount ?? c.claimAmount), 0);

  const statusCounts = Object.entries(
    claims.reduce<Record<string, number>>((acc, c) => {
      acc[c.status] = (acc[c.status] ?? 0) + 1;
      return acc;
    }, {}),
  ).map(([name, value]) => ({ name, value }));

  const categoryCounts = Object.entries(
    policies.reduce<Record<string, number>>((acc, p) => {
      const short = p.category.replace(' Insurance', '').replace(' Health', '');
      acc[short] = (acc[short] ?? 0) + 1;
      return acc;
    }, {}),
  ).map(([name, value]) => ({ name, value }));

  const fraudDistribution = [
    { name: 'Low (0–34)', value: fraudAlerts.filter((f) => f.riskScore < 35).length || 1, color: '#16A34A' },
    { name: 'Medium (35–64)', value: fraudAlerts.filter((f) => f.riskScore >= 35 && f.riskScore < 65).length || 1, color: '#D97706' },
    { name: 'High (65+)', value: fraudAlerts.filter((f) => f.riskScore >= 65).length || 1, color: '#DC2626' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl bg-gradient-to-r from-[#0A1F44] to-[#2563EB] p-5 text-white shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-200">
            System B • MediSure AI Internal Operations
          </p>
          <h2 className="mt-0.5 text-2xl font-extrabold tracking-tight">
            Insurance Company Command Center
          </h2>
          <p className="text-xs text-blue-100 mt-0.5">
            Monitor incoming hospital requests, claim approvals, fraud alerts, and all 7 AI agents (Demo Mode).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm" className="bg-white text-[#0A1F44] hover:bg-blue-50 font-bold">
            <Link to="/admin/hospital-requests">
              <Inbox className="h-4 w-4 text-brand-blue" />
              Review Hospital Requests
            </Link>
          </Button>
          <Button asChild size="sm" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20">
            <Link to="/admin/fraud-alerts">
              <ShieldAlert className="h-4 w-4" />
              Fraud Alerts ({openFraudAlerts})
            </Link>
          </Button>
        </div>
      </div>

      {/* 9 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard title="Total Customers" value={customers.length} icon={Users} tone="navy" />
        <StatCard title="Active Policies" value={activePolicies} icon={ShieldCheck} tone="blue" />
        <StatCard title="Pending Claims" value={pendingClaims} icon={FileCheck2} tone="warning" />
        <StatCard title="Approved Claims" value={approvedClaims} icon={CheckCircle2} tone="success" />
        <StatCard title="Rejected Claims" value={rejectedClaims} icon={XCircle} tone="error" />
        <StatCard title="Hospital Requests" value={hospitalRequests.length} icon={Inbox} tone="teal" />
        <StatCard title="Pending Cashless" value={pendingCashlessReqs} icon={ClipboardCheck} tone="blue" />
        <StatCard title="Open Fraud Alerts" value={openFraudAlerts} icon={ShieldAlert} tone="error" />
        <StatCard title="Total Settlement" value={formatINR(totalSettlement, true)} icon={IndianRupee} tone="success" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Monthly Claims vs Settled</CardTitle>
            <CardDescription>6-month illustrative volume trend</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analytics.claimsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Area type="monotone" dataKey="received" stroke="#2563EB" fill="#2563EB" fillOpacity={0.14} name="Received" />
                <Area type="monotone" dataKey="settled" stroke="#0D9488" fill="#0D9488" fillOpacity={0.14} name="Settled" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fraud Risk Distribution</CardTitle>
            <CardDescription>Score tiers across flagged requests</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={fraudDistribution} dataKey="value" nameKey="name" innerRadius={42} outerRadius={72} paddingAngle={3}>
                  {fraudDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Claim Categories &amp; Status</CardTitle>
            <CardDescription>Current {claims.length} mock claims</CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusCounts} dataKey="value" nameKey="name" innerRadius={38} outerRadius={68} paddingAngle={2}>
                  {statusCounts.map((e, i) => (
                    <Cell key={e.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Policy Categories</CardTitle>
            <CardDescription>Active portfolio split</CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryCounts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis dataKey="name" type="category" width={92} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#0A1F44" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hospital Request Activity</CardTitle>
            <CardDescription>Verifications &amp; pre-auths by city</CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.hospitalActivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="city" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="verifications" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="preAuths" fill="#0D9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Incoming Hospital Requests Snapshot */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Latest Incoming Hospital Requests</CardTitle>
            <CardDescription>Real-time shared demo bridge with NovaCare Hospital</CardDescription>
          </div>
          <Button asChild size="sm" variant="outline">
            <Link to="/admin/hospital-requests">Open Full Queue</Link>
          </Button>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
              <tr>
                <th className="px-3 py-2.5">Request ID</th>
                <th className="px-3 py-2.5">Hospital</th>
                <th className="px-3 py-2.5">Patient</th>
                <th className="px-3 py-2.5">Type</th>
                <th className="px-3 py-2.5">Submitted</th>
                <th className="px-3 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hospitalRequests.slice(0, 6).map((r) => (
                <tr key={r.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-mono font-bold text-[#0A1F44]">{r.requestId}</td>
                  <td className="px-3 py-2.5 font-medium">{r.hospitalName}</td>
                  <td className="px-3 py-2.5">{r.patientName} ({r.patientId})</td>
                  <td className="px-3 py-2.5">{r.requestType}</td>
                  <td className="px-3 py-2.5 text-brand-muted">{formatDateTime(r.submittedAt)}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={r.requestStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};
