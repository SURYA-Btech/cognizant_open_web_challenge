import React from 'react';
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
  Building2,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { customerService } from '@/services/api/customerService';
import { usePolicies } from '@/hooks/usePolicies';
import { useClaims } from '@/hooks/useClaims';
import { authorizationService, hospitalService } from '@/services/api/hospitalService';
import { adminService } from '@/services/api/corporateService';
import { policyService } from '@/services/api/policyService';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDate } from '@/utils/dates';

const COLORS = ['#123B70', '#2563EB', '#0D9488', '#D97706', '#DC2626', '#64748B'];

export const AdminDashboard: React.FC = () => {
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customerService.getAll(),
  });
  const { data: policies = [] } = usePolicies();
  const { data: claims = [] } = useClaims();
  const { data: hospitals = [] } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => hospitalService.getHospitals(),
  });
  const { data: preAuths = [] } = useQuery({
    queryKey: ['pre-auths'],
    queryFn: () => authorizationService.getPreAuthorizations(),
  });
  const { data: applications = [] } = useQuery({
    queryKey: ['applications'],
    queryFn: () => policyService.getApplications(),
  });
  const { data: analytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => adminService.getAnalytics(),
  });

  if (isLoading || !analytics) return <LoadingSkeleton />;

  const activePolicies = policies.filter((p) => p.status === 'Active' || p.status === 'Expiring Soon').length;
  const pendingClaims = claims.filter((c) => !['Settlement Completed', 'Rejected'].includes(c.status)).length;
  const pendingAuths = preAuths.filter((a) => !['Authorized', 'Not Authorized'].includes(a.status)).length;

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

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold tracking-tight text-brand-navy">
          Insurance Operations Overview
        </h2>
        <p className="text-xs text-brand-muted">
          Enterprise metrics across customers, policies, claims, network hospitals, and AI agents (fictional mock data).
        </p>
      </div>

      {/* 6 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard title="Customers" value={customers.length} icon={Users} tone="navy" />
        <StatCard title="Active Policies" value={activePolicies} icon={ShieldCheck} tone="blue" />
        <StatCard title="Pending Claims" value={pendingClaims} icon={FileCheck2} tone="warning" />
        <StatCard title="Network Hospitals" value={hospitals.length} icon={Building2} tone="teal" />
        <StatCard title="Pending Pre-Auths" value={pendingAuths} icon={ClipboardCheck} tone="error" />
        <StatCard title="Apps in Review" value={applications.length} icon={FileSpreadsheet} tone="navy" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Claims Received vs Settled</CardTitle>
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
            <CardTitle>Claim Status Distribution</CardTitle>
            <CardDescription>Current {claims.length} mock claims</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusCounts} dataKey="value" nameKey="name" innerRadius={44} outerRadius={74} paddingAngle={2}>
                  {statusCounts.map((e, i) => (
                    <Cell key={e.name} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-5 lg:grid-cols-3">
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
                <Bar dataKey="value" fill="#123B70" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Premium Collection Trend</CardTitle>
            <CardDescription>Illustrative (₹ Lakhs)</CardDescription>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.premiumTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val: number) => `₹${val}L`} />
                <Bar dataKey="amount" fill="#0D9488" radius={[6, 6, 0, 0]} name="Premium (₹L)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Hospital Network Activity</CardTitle>
            <CardDescription>Verifications & pre-auths by city</CardDescription>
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

      {/* Recent Activity Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Platform Requests</CardTitle>
          <CardDescription>Cross-portal operational queue</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
              <tr>
                <th className="px-3 py-2.5">Request ID</th>
                <th className="px-3 py-2.5">Customer / Hospital</th>
                <th className="px-3 py-2.5">Request Type</th>
                <th className="px-3 py-2.5">Date</th>
                <th className="px-3 py-2.5">Status</th>
                <th className="px-3 py-2.5">Assigned Team</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {claims.slice(0, 7).map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-mono font-bold text-brand-navy">{c.claimNumber}</td>
                  <td className="px-3 py-2.5 font-medium">{c.customerName}</td>
                  <td className="px-3 py-2.5">{c.claimType} Claim</td>
                  <td className="px-3 py-2.5 text-brand-muted">{formatDate(c.submittedDate)}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={c.status} /></td>
                  <td className="px-3 py-2.5 text-brand-muted">{c.assignedTeam}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};
