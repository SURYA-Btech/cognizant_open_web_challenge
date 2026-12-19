import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import { Download } from 'lucide-react';
import { customerService } from '@/services/api/customerService';
import { usePolicies } from '@/hooks/usePolicies';
import { policyService } from '@/services/api/policyService';
import { authorizationService, hospitalService } from '@/services/api/hospitalService';
import { agentService } from '@/services/api/assistantService';
import { corporateService, reportService } from '@/services/api/corporateService';
import type { Customer } from '@/types/customer';
import type { Policy } from '@/types/policy';
import type { Hospital } from '@/types/hospital';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/input';
import { csvDownload } from '@/utils/validation';
import { formatINR } from '@/utils/currency';
import { formatDate, formatDateTime } from '@/utils/dates';
import { API_CONFIG } from '@/utils/constants';
import { useToast } from '@/context/ToastContext';
import { resetMockStore } from '@/services/mocks/mockApi';

export const CustomerManagement: React.FC = () => {
  const { data: customers = [], isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customerService.getAll(),
  });
  const cols: ColumnDef<Customer, unknown>[] = useMemo(
    () => [
      { accessorKey: 'id', header: 'ID', cell: ({ row }) => <span className="font-mono font-bold text-brand-navy">{row.original.id}</span> },
      { accessorKey: 'name', header: 'Customer Name' },
      { accessorKey: 'email', header: 'Email' },
      { accessorKey: 'city', header: 'City' },
      { accessorKey: 'activePoliciesCount', header: 'Policies' },
      { accessorKey: 'kycStatus', header: 'KYC', cell: ({ row }) => <StatusBadge status={row.original.kycStatus} /> },
      { accessorKey: 'joinedDate', header: 'Joined', cell: ({ row }) => formatDate(row.original.joinedDate) },
    ],
    [],
  );
  if (isLoading) return <LoadingSkeleton />;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Customer Management</h2>
        <p className="text-xs text-brand-muted">Directory of {customers.length} fictional policyholders.</p>
      </div>
      <DataTable data={customers} columns={cols} searchPlaceholder="Search customers..." />
    </div>
  );
};

export const PolicyManagement: React.FC = () => {
  const { data: policies = [], isLoading } = usePolicies();
  const cols: ColumnDef<Policy, unknown>[] = useMemo(
    () => [
      { accessorKey: 'policyNumber', header: 'Policy No.', cell: ({ row }) => <span className="font-mono font-bold text-brand-navy">{row.original.policyNumber}</span> },
      { accessorKey: 'holderName', header: 'Holder' },
      { accessorKey: 'planName', header: 'Plan' },
      { accessorKey: 'sumInsured', header: 'Sum Insured', cell: ({ row }) => formatINR(row.original.sumInsured) },
      { accessorKey: 'remainingCoverage', header: 'Remaining', cell: ({ row }) => formatINR(row.original.remainingCoverage) },
      { accessorKey: 'expiryDate', header: 'Expiry', cell: ({ row }) => formatDate(row.original.expiryDate) },
      { accessorKey: 'status', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.status} /> },
    ],
    [],
  );
  if (isLoading) return <LoadingSkeleton />;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Policy Management</h2>
        <p className="text-xs text-brand-muted">View all {policies.length} policies across categories.</p>
      </div>
      <DataTable data={policies} columns={cols} searchPlaceholder="Search policies..." />
    </div>
  );
};

export const ApplicationsAdmin: React.FC = () => {
  const { data: apps = [], isLoading } = useQuery({
    queryKey: ['applications'],
    queryFn: () => policyService.getApplications(),
  });
  if (isLoading) return <LoadingSkeleton />;
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-extrabold text-brand-navy">Policy Applications</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {apps.map((a) => (
          <Card key={a.id} className="p-4 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="font-mono font-bold text-brand-navy">{a.referenceNumber}</span>
              <StatusBadge status={a.status} />
            </div>
            <p className="font-bold text-brand-text">{a.applicantName} ({a.city})</p>
            <p className="text-brand-muted">{a.planName} • Coverage {formatINR(a.coverageAmount)}</p>
            <p className="text-brand-muted">Est. Premium: {formatINR(a.estimatedPremium)}/yr • Submitted {formatDate(a.submittedDate)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const PreAuthAdmin: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['pre-auths'],
    queryFn: () => authorizationService.getPreAuthorizations(),
  });
  if (isLoading) return <LoadingSkeleton />;
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-extrabold text-brand-navy">Pre-Authorizations Review</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((pa) => (
          <Card key={pa.id} className="p-4 text-xs space-y-3">
            <div className="flex justify-between">
              <span className="font-mono font-bold text-brand-navy">{pa.referenceNumber}</span>
              <StatusBadge status={pa.status} />
            </div>
            <div>
              <p className="font-bold text-brand-text">{pa.patientName} ({pa.policyNumber})</p>
              <p className="text-brand-muted">{pa.hospitalName} • {pa.treatmentCategory}</p>
              <p className="mt-1 font-semibold">Est. Cost: {formatINR(pa.estimatedCost)}</p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="success"
                onClick={async () => {
                  await authorizationService.updatePreAuthStatus(pa.id, 'Authorized', pa.estimatedCost);
                  await queryClient.invalidateQueries({ queryKey: ['pre-auths'] });
                  toast({ title: 'Pre-auth authorized (mock)', variant: 'success' });
                }}
              >
                Authorize
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await authorizationService.updatePreAuthStatus(pa.id, 'Additional Information Required');
                  await queryClient.invalidateQueries({ queryKey: ['pre-auths'] });
                  toast({ title: 'Requested additional info', variant: 'warning' });
                }}
              >
                Request Info
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const HospitalNetworkAdmin: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: hospitals = [], isLoading } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => hospitalService.getHospitals(),
  });
  const cols: ColumnDef<Hospital, unknown>[] = useMemo(
    () => [
      { accessorKey: 'id', header: 'ID', cell: ({ row }) => <span className="font-mono font-bold text-brand-navy">{row.original.id}</span> },
      { accessorKey: 'name', header: 'Hospital' },
      { accessorKey: 'city', header: 'City' },
      { accessorKey: 'networkCategory', header: 'Category' },
      { accessorKey: 'agreementEndDate', header: 'Agreement End', cell: ({ row }) => formatDate(row.original.agreementEndDate) },
      { accessorKey: 'networkStatus', header: 'Status', cell: ({ row }) => <StatusBadge status={row.original.networkStatus} /> },
      {
        id: 'update',
        header: 'Toggle Network',
        enableSorting: false,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const next = row.original.networkStatus === 'Preferred' ? 'In-Network' : 'Preferred';
              await hospitalService.updateNetworkStatus(row.original.id, next, 'Active');
              await queryClient.invalidateQueries({ queryKey: ['hospitals'] });
              toast({ title: 'Hospital status updated', description: `${row.original.name} → ${next}`, variant: 'success' });
            }}
          >
            Set {row.original.networkStatus === 'Preferred' ? 'In-Network' : 'Preferred'}
          </Button>
        ),
      },
    ],
    [queryClient, toast],
  );
  if (isLoading) return <LoadingSkeleton />;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Hospital Network Management</h2>
        <p className="text-xs text-brand-muted">Review registered hospitals, agreements, and empanelment statuses.</p>
      </div>
      <DataTable data={hospitals} columns={cols} searchPlaceholder="Search hospitals..." />
    </div>
  );
};

export const CorporateAccountsAdmin: React.FC = () => {
  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ['corporate-accounts'],
    queryFn: () => corporateService.getAccounts(),
  });
  if (isLoading) return <LoadingSkeleton />;
  return (
    <div className="space-y-5">
      <h2 className="text-xl font-extrabold text-brand-navy">Corporate Accounts</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {accounts.map((acc) => (
          <Card key={acc.id} className="p-5 text-xs space-y-2">
            <div className="flex justify-between">
              <span className="font-mono font-bold text-brand-navy">{acc.policyNumber}</span>
              <StatusBadge status={acc.status} />
            </div>
            <h3 className="text-base font-bold text-brand-text">{acc.companyName}</h3>
            <p className="text-brand-muted">{acc.industry}</p>
            <div className="rounded-xl bg-slate-50 p-3 space-y-1">
              <p>Employees: <strong>{acc.enrolledEmployees}</strong> • Dependents: <strong>{acc.totalDependents}</strong></p>
              <p>Annual Premium: <strong>{formatINR(acc.annualPremium)}</strong></p>
              <p>Renewal: <strong>{formatDate(acc.renewalDate)}</strong></p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const ReportsPage: React.FC = () => {
  const { toast } = useToast();
  const [policyType, setPolicyType] = useState('All');

  const exportReport = (name: string, rows: Array<Record<string, string | number>>) => {
    csvDownload(`${name}.csv`, rows);
    toast({ title: 'CSV exported', description: `${name}.csv downloaded.`, variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-brand-navy">Reports & Analytics</h2>
          <p className="text-xs text-brand-muted">Export CSV summaries for claims, policies, hospitals, and agent performance.</p>
        </div>
        <Select value={policyType} onChange={(e) => setPolicyType(e.target.value)} className="h-9 w-52 text-xs">
          <option value="All">All Policy Categories</option>
          <option value="Family Floater Insurance">Family Floater</option>
          <option value="Individual Health Insurance">Individual Health</option>
          <option value="Personal Accident Insurance">Personal Accident</option>
        </Select>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[
          { title: 'Claims Summary Report', desc: 'All cashless, reimbursement, and accident claims.', fn: () => exportReport('claims_summary', reportService.getClaimsSummaryRows()) },
          { title: 'Policy Portfolio Report', desc: 'Coverage limits, utilization, premiums, and expiry.', fn: () => exportReport('policy_summary', reportService.getPolicySummaryRows().filter((r) => policyType === 'All' || r.Category === policyType)) },
          { title: 'Hospital Network Report', desc: 'Empanelled hospitals, agreement status, and tiers.', fn: () => exportReport('hospital_network', reportService.getHospitalNetworkRows()) },
        ].map((r) => (
          <Card key={r.title} className="p-5 flex flex-col gap-3">
            <CardTitle className="text-base">{r.title}</CardTitle>
            <CardDescription className="flex-1">{r.desc}</CardDescription>
            <Button size="sm" variant="navy" onClick={r.fn}>
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const AuditLogsPage: React.FC = () => {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => agentService.getAuditLogs(),
  });
  if (isLoading) return <LoadingSkeleton />;
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Audit Logs</h2>
        <p className="text-xs text-brand-muted">Traceable record of administrative and portal actions.</p>
      </div>
      <Card className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Resource</th>
              <th className="px-4 py-3">Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-brand-muted">{formatDateTime(l.timestamp)}</td>
                <td className="px-4 py-3 font-semibold">{l.actor}</td>
                <td className="px-4 py-3 uppercase text-[10px] font-bold">{l.role}</td>
                <td className="px-4 py-3">{l.action}</td>
                <td className="px-4 py-3 font-mono">{l.resource}</td>
                <td className="px-4 py-3"><StatusBadge status={l.outcome} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};

export const AdminSettingsPage: React.FC = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const handleReset = async () => {
    resetMockStore();
    await queryClient.invalidateQueries();
    toast({
      title: 'Demo data reset',
      description: 'Restored initial PAT1001, bills, requests, and agent logs.',
      variant: 'success',
    });
  };
  return (
    <div className="max-w-2xl space-y-5">
      <h2 className="text-xl font-extrabold text-brand-navy">Platform &amp; API Settings</h2>
      <Card>
        <CardHeader>
          <CardTitle>Backend Integration Configuration</CardTitle>
          <CardDescription>Read from Vite environment variables (.env)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="flex justify-between rounded-lg bg-slate-50 p-3 border">
            <span className="font-semibold text-brand-muted">VITE_API_BASE_URL</span>
            <span className="font-mono font-bold text-brand-navy">{API_CONFIG.baseUrl}</span>
          </div>
          <div className="flex justify-between rounded-lg bg-slate-50 p-3 border">
            <span className="font-semibold text-brand-muted">VITE_USE_MOCKS</span>
            <StatusBadge status={API_CONFIG.useMocks ? 'Active' : 'Operational'} />
          </div>
          <p className="text-[11px] text-brand-muted">
            Set <code>VITE_USE_MOCKS=false</code> once the backend API is running to switch all
            typed service methods to real REST endpoints without rewriting UI components.
            No LLM API keys belong in frontend environment variables.
          </p>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] text-brand-muted">
              Browser-local demo data resets to initial fictional seed records.
            </span>
            <Button size="sm" variant="outline" onClick={handleReset}>
              Reset Demo Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
