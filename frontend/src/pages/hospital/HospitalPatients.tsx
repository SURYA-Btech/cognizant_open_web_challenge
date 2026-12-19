import React, { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { ColumnDef } from '@tanstack/react-table';
import {
  ClipboardCheck,
  Eye,
  FileCheck2,
  Plus,
  Receipt,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { patientService } from '@/services/api/patientService';
import type { HospitalPatient } from '@/types/patient';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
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
import { useNotifications } from '@/context/NotificationContext';
import { TREATMENT_CATEGORIES } from '@/utils/constants';
import { formatDate } from '@/utils/dates';

export const HospitalPatients: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { setActivePatientContext } = useNotifications();

  const { data: patients = [], isLoading } = useQuery({
    queryKey: ['hospital-patients'],
    queryFn: () => patientService.getPatients(),
  });

  const [statusFilter, setStatusFilter] = useState('All');
  const [addOpen, setAddOpen] = useState(false);

  const [name, setName] = useState('');
  const [age, setAge] = useState(35);
  const [gender, setGender] = useState<HospitalPatient['gender']>('Male');
  const [policyNumber, setPolicyNumber] = useState('POL1001');
  const [treatment, setTreatment] = useState('');
  const [treatmentCategory, setTreatmentCategory] = useState(TREATMENT_CATEGORIES[0]);
  const [assignedDoctor, setAssignedDoctor] = useState('Dr. Ramesh Nair');
  const [ward, setWard] = useState('General Ward A');
  const [phone, setPhone] = useState('+91 98450 99000');

  const handleAskAI = useCallback((patient: HospitalPatient) => {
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
  }, [navigate, setActivePatientContext]);

  const filteredPatients = useMemo(() => {
    if (statusFilter === 'All') return patients;
    return patients.filter((p) => p.verificationStatus === statusFilter);
  }, [patients, statusFilter]);

  const columns: ColumnDef<HospitalPatient, unknown>[] = useMemo(
    () => [
      {
        accessorKey: 'id',
        header: 'Patient ID',
        cell: ({ row }) => (
          <Link
            to={`/hospital/patients/${row.original.id}`}
            className="font-mono font-bold text-[#0A4D68] hover:underline"
          >
            {row.original.id}
          </Link>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Patient Name',
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-brand-text">{row.original.name}</p>
            <p className="text-[10px] text-brand-muted">
              {row.original.ward} • {row.original.bedNumber}
            </p>
          </div>
        ),
      },
      { accessorKey: 'age', header: 'Age' },
      {
        accessorKey: 'admissionDate',
        header: 'Admission Date',
        cell: ({ row }) => formatDate(row.original.admissionDate),
      },
      {
        accessorKey: 'treatment',
        header: 'Treatment',
        cell: ({ row }) => (
          <span className="line-clamp-1 max-w-[200px]" title={row.original.treatment}>
            {row.original.treatment}
          </span>
        ),
      },
      {
        accessorKey: 'policyNumber',
        header: 'Policy No.',
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.policyNumber}</span>,
      },
      {
        accessorKey: 'policyStatus',
        header: 'Insurance Status',
        cell: ({ row }) => <StatusBadge status={row.original.policyStatus} />,
      },
      {
        accessorKey: 'verificationStatus',
        header: 'Verification Status',
        cell: ({ row }) => <StatusBadge status={row.original.verificationStatus} />,
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex flex-wrap items-center gap-1">
              <Button
                size="sm"
                variant="outline"
                className="h-7 px-2 text-[11px]"
                title="View Patient"
                onClick={() => navigate(`/hospital/patients/${p.id}`)}
              >
                <Eye className="h-3 w-3" />
                View
              </Button>
              <Button
                size="sm"
                variant="teal"
                className="h-7 px-2 text-[11px]"
                title="Ask Hospital AI Agent"
                onClick={() => handleAskAI(p)}
              >
                <Sparkles className="h-3 w-3" />
                Ask AI
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-1.5 text-[11px]"
                title="Verify Insurance"
                onClick={() => navigate(`/hospital/verification?patientId=${p.id}`)}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-brand-blue" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-1.5 text-[11px]"
                title="View Bill"
                onClick={() => navigate(`/hospital/bills?patientId=${p.id}`)}
              >
                <Receipt className="h-3.5 w-3.5 text-brand-teal" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-1.5 text-[11px]"
                title="Submit Cashless Request"
                onClick={() => navigate(`/hospital/pre-authorization?patientId=${p.id}`)}
              >
                <ClipboardCheck className="h-3.5 w-3.5 text-amber-600" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-1.5 text-[11px]"
                title="Submit Claim"
                onClick={() => navigate(`/hospital/claims?patientId=${p.id}`)}
              >
                <FileCheck2 className="h-3.5 w-3.5 text-brand-navy" />
              </Button>
            </div>
          );
        },
      },
    ],
    [navigate, handleAskAI],
  );

  const handleRegisterPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !treatment.trim()) {
      toast({ title: 'Required fields missing', description: 'Enter patient name and treatment.', variant: 'error' });
      return;
    }
    const created = await patientService.createPatient({
      name: name.trim(),
      age: Number(age),
      gender,
      dob: '1991-01-01',
      phone,
      ward,
      bedNumber: `B-${Math.floor(100 + Math.random() * 200)}`,
      admissionDate: new Date().toISOString().slice(0, 10),
      admissionStatus: 'Admitted',
      treatment: treatment.trim(),
      treatmentCategory,
      assignedDoctor,
      hospitalId: 'HOSP-01',
      hospitalName: 'NovaCare Hospital',
      insuranceCompany: 'MediSure AI',
      policyNumber: policyNumber.trim().toUpperCase(),
      policyStatus: 'Active',
    });
    await queryClient.invalidateQueries({ queryKey: ['hospital-patients'] });
    setAddOpen(false);
    setName('');
    setTreatment('');
    toast({
      title: 'Patient registered',
      description: `${created.id} (${created.name}) added to NovaCare Hospital registry.`,
      variant: 'success',
    });
  };

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A4D68]">Hospital Patient Registry</h2>
          <p className="text-xs text-brand-muted">
            Select any patient to inspect bills, run verification, or open the Hospital AI Agent with automatic patient context.
          </p>
        </div>
        <Button
          size="sm"
          className="bg-gradient-to-r from-[#0A4D68] to-[#0D9488] text-white"
          onClick={() => setAddOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Register Patient
        </Button>
      </div>

      <DataTable
        data={filteredPatients}
        columns={columns}
        pageSize={10}
        searchPlaceholder="Search patient ID, name, policy, or treatment..."
        toolbarExtra={
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 w-48 text-xs"
          >
            <option value="All">All Verification Statuses</option>
            <option value="Verified">Verified</option>
            <option value="Not Verified">Not Verified</option>
            <option value="Pending">Pending</option>
            <option value="Manual Review Required">Manual Review Required</option>
            <option value="Expired">Expired</option>
            <option value="Policy Not Found">Policy Not Found</option>
          </Select>
        }
      />

      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent maxWidthClass="max-w-lg">
          <DialogHeader>
            <DialogTitle>Register New Hospital Patient</DialogTitle>
            <DialogDescription>Adds a fictional patient record to local demo storage</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRegisterPatient} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Patient Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Rohan Mehta" />
              </div>
              <div className="space-y-1">
                <Label>Age</Label>
                <Input type="number" value={age} onChange={(e) => setAge(Number(e.target.value))} />
              </div>
              <div className="space-y-1">
                <Label>Gender</Label>
                <Select value={gender} onChange={(e) => setGender(e.target.value as HospitalPatient['gender'])}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Policy Number</Label>
                <Input value={policyNumber} onChange={(e) => setPolicyNumber(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Treatment Category</Label>
                <Select value={treatmentCategory} onChange={(e) => setTreatmentCategory(e.target.value)}>
                  {TREATMENT_CATEGORIES.map((t) => <option key={t} value={t}>{t}</option>)}
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Assigned Doctor</Label>
                <Input value={assignedDoctor} onChange={(e) => setAssignedDoctor(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Ward</Label>
                <Input value={ward} onChange={(e) => setWard(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Contact Phone</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
            </div>
            <div className="space-y-1">
              <Label>Treatment Details</Label>
              <Input value={treatment} onChange={(e) => setTreatment(e.target.value)} placeholder="e.g., Cardiac Observation" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
              <Button type="submit" variant="teal">Save Patient</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
