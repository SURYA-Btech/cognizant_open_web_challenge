import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import {
  AlertTriangle,
  Building2,
  Calculator,
  Clock,
  FileCheck2,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePolicies } from '@/hooks/usePolicies';
import { useClaims } from '@/hooks/useClaims';
import { StatCard } from '@/components/dashboard/StatCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { ActivityTimeline } from '@/components/common/ActivityTimeline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNotifications } from '@/context/NotificationContext';
import { formatINR } from '@/utils/currency';
import { daysUntil, formatDate } from '@/utils/dates';

export const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { setAssistantOpen } = useNotifications();
  const customerId = user?.customerId ?? 'CUST-101';

  const { data: policies = [], isLoading: pLoading } = usePolicies(customerId);
  const { data: claims = [], isLoading: cLoading } = useClaims({ customerId });

  if (pLoading || cLoading) return <LoadingSkeleton />;

  const activePolicies = policies.filter(
    (p) => p.status === 'Active' || p.status === 'Expiring Soon',
  );
  const totalSumInsured = activePolicies.reduce((s, p) => s + p.sumInsured, 0);
  const totalRemaining = activePolicies.reduce((s, p) => s + p.remainingCoverage, 0);
  const pendingClaims = claims.filter(
    (c) => !['Settlement Completed', 'Rejected', 'Approved'].includes(c.status),
  );

  const primaryPolicy = policies[0];
  const expiringPolicy = policies.find((p) => p.status === 'Expiring Soon') ?? primaryPolicy;

  const usageData = primaryPolicy
    ? [
        { name: 'Used Coverage', value: primaryPolicy.usedCoverage, color: '#2563EB' },
        { name: 'Remaining Coverage', value: primaryPolicy.remainingCoverage, color: '#0D9488' },
      ]
    : [];

  const firstName = user?.name.split(' ')[0] ?? 'Surya';

  const timelineItems = [
    ...claims.slice(0, 3).map((c) => ({
      title: `Claim ${c.claimNumber} (${c.claimType})`,
      subtitle: `${c.hospitalName} • ${c.status}`,
      date: c.submittedDate,
      status:
        c.status === 'Settlement Completed'
          ? ('completed' as const)
          : c.status === 'Additional Information Required'
            ? ('warning' as const)
            : ('current' as const),
    })),
    ...(primaryPolicy
      ? [
          {
            title: `Policy ${primaryPolicy.policyNumber} Active`,
            subtitle: `${primaryPolicy.planName} (${primaryPolicy.coveredMembers.length} members)`,
            date: primaryPolicy.startDate,
            status: 'completed' as const,
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-brand-navy">
            Welcome back, {firstName}
          </h2>
          <p className="text-xs text-brand-muted">
            Here is your health coverage summary, active claims, and upcoming renewals.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/customer/calculator">
              <Calculator className="h-3.5 w-3.5" />
              Calculate Premium
            </Link>
          </Button>
          <Button variant="ai" size="sm" onClick={() => setAssistantOpen(true)}>
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI Assistant
          </Button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Active Policies"
          value={activePolicies.length}
          subtitle={`${policies.length} total enrolled`}
          icon={ShieldCheck}
          tone="navy"
        />
        <StatCard
          title="Total Sum Insured"
          value={formatINR(totalSumInsured, true)}
          subtitle={formatINR(totalSumInsured)}
          icon={Wallet}
          tone="blue"
        />
        <StatCard
          title="Available Coverage"
          value={formatINR(totalRemaining, true)}
          subtitle="Across active policies"
          icon={ShieldCheck}
          tone="teal"
        />
        <StatCard
          title="Pending Claims"
          value={pendingClaims.length}
          subtitle="Awaiting review or info"
          icon={Clock}
          tone="warning"
        />
      </div>

      {/* Current Policy & Coverage Usage */}
      <div className="grid gap-5 lg:grid-cols-3">
        {primaryPolicy && (
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div>
                <CardDescription>Primary Active Policy</CardDescription>
                <CardTitle className="mt-1 text-lg text-brand-navy">
                  {primaryPolicy.planName}
                </CardTitle>
              </div>
              <StatusBadge status={primaryPolicy.status} />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-[11px] text-brand-muted">Policy Number</p>
                  <p className="mt-0.5 font-mono font-bold text-brand-navy">
                    {primaryPolicy.policyNumber}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-brand-muted">Sum Insured</p>
                  <p className="mt-0.5 font-bold text-brand-text">
                    {formatINR(primaryPolicy.sumInsured)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-brand-muted">Start Date</p>
                  <p className="mt-0.5 font-semibold text-brand-text">
                    {formatDate(primaryPolicy.startDate)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-brand-muted">Expiry Date</p>
                  <p className="mt-0.5 font-semibold text-brand-text">
                    {formatDate(primaryPolicy.expiryDate)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-brand-muted">
                  Covered Family Members ({primaryPolicy.coveredMembers.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {primaryPolicy.coveredMembers.map((m) => (
                    <span
                      key={m}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-brand-text"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button asChild size="sm" variant="default">
                  <Link to={`/customer/policies?selected=${primaryPolicy.policyNumber}`}>
                    View Policy
                  </Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link to={`/customer/policies?selected=${primaryPolicy.policyNumber}&renew=1`}>
                    Renew Policy
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Coverage Usage Donut */}
        <Card>
          <CardHeader>
            <CardTitle>Coverage Usage</CardTitle>
            <CardDescription>{primaryPolicy?.policyNumber} utilization</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={usageData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={72}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {usageData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatINR(val)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            {primaryPolicy && (
              <div className="mt-2 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-brand-muted">Total Coverage</span>
                  <span className="font-bold">{formatINR(primaryPolicy.sumInsured)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1.5 text-brand-muted">
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-blue" />
                    Used Coverage
                  </span>
                  <span className="font-semibold text-brand-blue">
                    {formatINR(primaryPolicy.usedCoverage)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="flex items-center gap-1.5 text-brand-muted">
                    <span className="h-2.5 w-2.5 rounded-full bg-brand-teal" />
                    Remaining Coverage
                  </span>
                  <span className="font-semibold text-brand-teal">
                    {formatINR(primaryPolicy.remainingCoverage)}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Renewal Reminder */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              { label: 'Apply for Insurance', to: '/customer/apply', icon: PlusCircle },
              { label: 'Calculate Premium', to: '/customer/calculator', icon: Calculator },
              { label: 'Submit Claim', to: '/customer/claims', icon: FileCheck2 },
              { label: 'Find Hospital', to: '/customer/hospitals', icon: Building2 },
            ].map((a) => {
              const Icon = a.icon;
              return (
                <Link
                  key={a.label}
                  to={a.to}
                  className="flex flex-col items-center justify-center rounded-xl border border-brand-border bg-slate-50/70 p-3 text-center text-xs font-semibold text-brand-text transition-all hover:border-brand-blue hover:bg-blue-50/60"
                >
                  <Icon className="h-5 w-5 text-brand-blue" />
                  <span className="mt-2">{a.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="flex flex-col items-center justify-center rounded-xl ai-gradient p-3 text-center text-xs font-semibold text-white transition-opacity hover:opacity-95"
            >
              <Sparkles className="h-5 w-5" />
              <span className="mt-2">Ask AI Assistant</span>
            </button>
          </CardContent>
        </Card>

        {expiringPolicy && (
          <Card className="border-amber-200 bg-amber-50/50">
            <CardHeader>
              <div className="flex items-center gap-2 text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <CardTitle className="text-sm text-amber-900">Renewal Reminder</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <p className="text-amber-900/90">
                <strong>{expiringPolicy.planName}</strong> ({expiringPolicy.policyNumber}) expires on{' '}
                <strong>{formatDate(expiringPolicy.expiryDate)}</strong>
                {daysUntil(expiringPolicy.expiryDate) > 0
                  ? ` (in ${daysUntil(expiringPolicy.expiryDate)} days).`
                  : '.'}
              </p>
              <Button asChild size="sm" variant="navy" className="w-full">
                <Link to={`/customer/policies?selected=${expiringPolicy.policyNumber}`}>
                  Review & Renew
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Recent Claims & Recent Activity */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Claims</CardTitle>
              <CardDescription>Track cashless, reimbursement, and accident claims</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/customer/claims">View All</Link>
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-border text-[11px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="py-2.5 pr-3">Claim ID</th>
                  <th className="py-2.5 pr-3">Type</th>
                  <th className="py-2.5 pr-3">Hospital</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5 pr-3">Date</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {claims.slice(0, 5).map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-3 pr-3 font-mono font-semibold text-brand-navy">
                      {c.claimNumber}
                    </td>
                    <td className="py-3 pr-3">{c.claimType}</td>
                    <td className="py-3 pr-3 max-w-[160px] truncate">{c.hospitalName}</td>
                    <td className="py-3 pr-3 font-semibold">{formatINR(c.claimAmount)}</td>
                    <td className="py-3 pr-3 text-brand-muted">{formatDate(c.submittedDate)}</td>
                    <td className="py-3 pr-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => navigate(`/customer/claims?selected=${c.claimNumber}`)}
                      >
                        View Details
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
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Policy & claim timeline</CardDescription>
          </CardHeader>
          <CardContent>
            <ActivityTimeline items={timelineItems} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
