import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, FileText, Save, UserCircle2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { usePolicies } from '@/hooks/usePolicies';
import { customerService } from '@/services/api/customerService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/dates';

export const CustomerDocuments: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: policies = [], isLoading } = usePolicies(user?.customerId ?? 'CUST-101');

  if (isLoading) return <LoadingSkeleton />;

  const docs = policies.flatMap((p) =>
    p.documents.map((d) => ({ ...d, policyNumber: p.policyNumber, planName: p.planName })),
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Policy Documents Vault</h2>
        <p className="text-xs text-brand-muted">
          Download policy schedules, e-health cards, and renewal notices (sample mock files).
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {docs.map((doc) => (
          <Card key={doc.id} className="flex items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-brand-text">{doc.name}</p>
                <p className="text-[11px] text-brand-muted">
                  {doc.policyNumber} • {doc.type} • {doc.size}
                </p>
                <p className="text-[10px] text-slate-400">Uploaded {formatDate(doc.uploadedDate)}</p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                toast({
                  title: 'Demo download ready',
                  description: `Sample file: ${doc.name}`,
                  variant: 'info',
                })
              }
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const CustomerProfile: React.FC = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const customerId = user?.customerId ?? 'CUST-101';

  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer-me', customerId],
    queryFn: () => customerService.getMe(customerId),
  });

  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  if (isLoading || !customer) return <LoadingSkeleton />;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await customerService.updateProfile(customer.id, {
      phone: phone || customer.phone,
      address: address || customer.address,
    });
    await queryClient.invalidateQueries({ queryKey: ['customer-me'] });
    toast({ title: 'Profile updated', description: 'Changes saved in mock session.', variant: 'success' });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Profile & Family</h2>
        <p className="text-xs text-brand-muted">Manage contact details and view KYC status.</p>
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-navy text-white">
              <UserCircle2 className="h-6 w-6" />
            </div>
            <div>
              <CardTitle>{customer.name}</CardTitle>
              <CardDescription>{customer.email} • ID: {customer.id}</CardDescription>
            </div>
          </div>
          <StatusBadge status={customer.kycStatus} />
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Phone Number</Label>
              <Input
                defaultValue={customer.phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>City / State</Label>
              <Input value={`${customer.city}, ${customer.state}`} disabled />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Address</Label>
              <Input
                defaultValue={customer.address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" size="sm">
                <Save className="h-3.5 w-3.5" />
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Registered Family Members</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {customer.familyMembers.map((fm) => (
            <div key={fm.id} className="rounded-xl border border-slate-200 p-3.5 text-xs">
              <p className="font-bold text-brand-text">{fm.name}</p>
              <p className="text-brand-muted">
                {fm.relation} • {fm.age} yrs • {fm.gender} • DOB {formatDate(fm.dob)}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
