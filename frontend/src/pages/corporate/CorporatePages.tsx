import React, { useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Briefcase,
  Calendar,
  Download,
  Lock,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { adminService, corporateService } from '@/services/api/corporateService';
import type { CorporateEmployee, EnrollmentChangeRequest } from '@/types/corporate';
import { StatCard } from '@/components/dashboard/StatCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/context/ToastContext';
import { csvDownload } from '@/utils/validation';
import { formatINR } from '@/utils/currency';
import { formatDate } from '@/utils/dates';

export const CorporateDashboard: React.FC = () => {
  const { data: accounts = [], isLoading } = useQuery({
    queryKey: ['corporate-accounts'],
    queryFn: () => corporateService.getAccounts(),
  });
  const { data: analytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () => adminService.getAnalytics(),
  });

  if (isLoading || !analytics) return <LoadingSkeleton />;
  const acc = accounts[0];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-brand-navy">{acc.companyName}</h2>
        <p className="text-xs text-brand-muted">
          Group Policy {acc.policyNumber} • {acc.planName} • Privacy-safe HR view
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-2.5 text-xs text-teal-900">
        <Lock className="h-4 w-4 shrink-0 text-brand-teal" />
        <span>
          <strong>Privacy Protection Active:</strong> Individual employee diagnoses and medical
          records are strictly hidden from corporate HR users. Only aggregated statistics are shown.
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Enrolled Employees" value={acc.enrolledEmployees} icon={Users} tone="navy" />
        <StatCard title="Covered Dependents" value={acc.totalDependents} icon={ShieldCheck} tone="blue" />
        <StatCard title="Group Annual Premium" value={formatINR(acc.annualPremium, true)} icon={Briefcase} tone="teal" />
        <StatCard title="Renewal Date" value={formatDate(acc.renewalDate)} icon={Calendar} tone="warning" />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Aggregated Claims Utilization by Department</CardTitle>
            <CardDescription>Anonymized count (no employee identities or diagnoses)</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.corporateClaimsByDept}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="department" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="claims" fill="#2563EB" radius={[6, 6, 0, 0]} name="Claims Count" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Group Policy Snapshot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex justify-between"><span className="text-brand-muted">Policy Status</span><StatusBadge status={acc.status} /></div>
            <div className="flex justify-between"><span className="text-brand-muted">Cover per Family</span><span className="font-bold">{formatINR(acc.sumInsuredPerFamily)}</span></div>
            <div className="flex justify-between"><span className="text-brand-muted">Total Group Cover</span><span className="font-bold">{formatINR(acc.totalGroupSumInsured, true)}</span></div>
            <div className="flex justify-between"><span className="text-brand-muted">Account Manager</span><span className="font-semibold">{acc.accountManager}</span></div>
            <div className="flex justify-between"><span className="text-brand-muted">HR Contact</span><span className="font-semibold">{acc.hrContactName}</span></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export const EmployeeManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: employees = [], isLoading } = useQuery({
    queryKey: ['corporate-employees'],
    queryFn: () => corporateService.getEmployees(),
  });
  const { data: requests = [] } = useQuery({
    queryKey: ['corporate-requests'],
    queryFn: () => corporateService.getChangeRequests(),
  });

  const [open, setOpen] = useState(false);
  const [reqType, setReqType] = useState<EnrollmentChangeRequest['type']>('Addition');
  const [empCode, setEmpCode] = useState('VTX-1450');
  const [empName, setEmpName] = useState('');
  const [dept, setDept] = useState('Engineering');

  const cols: ColumnDef<CorporateEmployee, unknown>[] = useMemo(
    () => [
      { accessorKey: 'employeeCode', header: 'Emp Code', cell: ({ row }) => <span className="font-mono font-bold text-brand-navy">{row.original.employeeCode}</span> },
      { accessorKey: 'name', header: 'Employee Name' },
      { accessorKey: 'department', header: 'Department' },
      { accessorKey: 'dependentsCount', header: 'Dependents' },
      { accessorKey: 'coverageLimit', header: 'Coverage Limit', cell: ({ row }) => formatINR(row.original.coverageLimit) },
      { accessorKey: 'cardStatus', header: 'E-Card', cell: ({ row }) => <StatusBadge status={row.original.cardStatus} /> },
      { accessorKey: 'enrollmentStatus', header: 'Enrollment', cell: ({ row }) => <StatusBadge status={row.original.enrollmentStatus} /> },
    ],
    [],
  );

  if (isLoading) return <LoadingSkeleton />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim()) {
      toast({ title: 'Enter employee name', variant: 'error' });
      return;
    }
    await corporateService.submitChangeRequest({
      type: reqType,
      employeeCode: empCode,
      employeeName: empName,
      department: dept,
      effectiveDate: new Date().toISOString().slice(0, 10),
    });
    await queryClient.invalidateQueries({ queryKey: ['corporate-employees'] });
    await queryClient.invalidateQueries({ queryKey: ['corporate-requests'] });
    setOpen(false);
    setEmpName('');
    toast({ title: `${reqType} request submitted`, description: 'Updated in HR enrollment queue (mock).', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-brand-navy">Employee Enrollment & Dependents</h2>
          <p className="text-xs text-brand-muted">Verify coverage status and submit addition/removal requests (no medical data shown).</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Request Change
        </Button>
      </div>

      <DataTable data={employees} columns={cols} searchPlaceholder="Search employee or department..." />

      <Card>
        <CardHeader>
          <CardTitle>Addition / Removal Request History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs">
          {requests.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3">
              <div>
                <p className="font-bold text-brand-navy">{r.id} — {r.type}: {r.employeeName} ({r.employeeCode})</p>
                <p className="text-brand-muted">{r.department} • Effective {formatDate(r.effectiveDate)}</p>
              </div>
              <StatusBadge status={r.status} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent maxWidthClass="max-w-md">
          <DialogHeader>
            <DialogTitle>Employee Enrollment Request</DialogTitle>
            <DialogDescription>Submit an addition, removal, or dependent update</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <Label>Request Type</Label>
              <Select value={reqType} onChange={(e) => setReqType(e.target.value as EnrollmentChangeRequest['type'])}>
                <option value="Addition">Addition</option>
                <option value="Removal">Removal</option>
                <option value="Dependent Update">Dependent Update</option>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Employee Code</Label>
              <Input value={empCode} onChange={(e) => setEmpCode(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label>Employee Name</Label>
              <Input value={empName} onChange={(e) => setEmpName(e.target.value)} placeholder="e.g., Ritu Sharma" />
            </div>
            <div className="space-y-1">
              <Label>Department</Label>
              <Input value={dept} onChange={(e) => setDept(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit">Submit Request</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export const GroupPolicies: React.FC = () => {
  const { toast } = useToast();
  const { data: accounts = [] } = useQuery({
    queryKey: ['corporate-accounts'],
    queryFn: () => corporateService.getAccounts(),
  });
  const acc = accounts[0];
  if (!acc) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Group Policies & HR Reports</h2>
        <p className="text-xs text-brand-muted">Review master policy terms, renewal timeline, and export anonymized HR reports.</p>
      </div>
      <Card className="p-6 text-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-mono font-bold text-brand-navy">{acc.policyNumber}</p>
            <h3 className="text-lg font-extrabold text-brand-text">{acc.planName}</h3>
          </div>
          <StatusBadge status={acc.status} />
        </div>
        <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
          <div><p className="text-brand-muted">Enrolled Employees</p><p className="font-bold">{acc.enrolledEmployees}</p></div>
          <div><p className="text-brand-muted">Total Dependents</p><p className="font-bold">{acc.totalDependents}</p></div>
          <div><p className="text-brand-muted">Renewal Date</p><p className="font-bold">{formatDate(acc.renewalDate)}</p></div>
        </div>
        <Button
          size="sm"
          variant="navy"
          onClick={() => {
            csvDownload('corporate_aggregated_report.csv', [
              {
                PolicyNumber: acc.policyNumber,
                Company: acc.companyName,
                EnrolledEmployees: acc.enrolledEmployees,
                Dependents: acc.totalDependents,
                AnnualPremiumINR: acc.annualPremium,
                RenewalDate: acc.renewalDate,
              },
            ]);
            toast({ title: 'HR Report exported', variant: 'success' });
          }}
        >
          <Download className="h-4 w-4" />
          Export Aggregated HR Report
        </Button>
      </Card>
    </div>
  );
};
