import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, Download } from 'lucide-react';
import { verificationService } from '@/services/api/verificationService';
import { hospitalService } from '@/services/api/hospitalService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { csvDownload } from '@/utils/validation';
import { formatDate } from '@/utils/dates';
import { useToast } from '@/context/ToastContext';

export const HospitalReports: React.FC = () => {
  const { toast } = useToast();
  const { data: batches = [] } = useQuery({
    queryKey: ['bulk-batches'],
    queryFn: () => verificationService.getBulkBatches(),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Hospital Reports & Exports</h2>
        <p className="text-xs text-brand-muted">Download verification batch summaries and reconciliation reports.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {batches.map((b) => (
          <Card key={b.requestId} className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-sm font-bold text-brand-navy">{b.requestId}</span>
              <StatusBadge status={b.status} />
            </div>
            <p className="text-xs text-brand-muted">
              {b.totalRecords} patients • {b.verifiedCount} verified • {b.ineligibleCount} expired/out-of-network
            </p>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                csvDownload(
                  `report_${b.requestId}.csv`,
                  b.results.map((r) => ({
                    PatientID: r.patientId,
                    PatientName: r.patientName,
                    PolicyNumber: r.policyNumber,
                    Eligibility: r.coverageEligibility,
                    Status: r.verificationStatus,
                    AvailableCoverINR: r.availableCoverage,
                  })),
                );
                toast({ title: 'Report exported', variant: 'success' });
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const HospitalProfile: React.FC = () => {
  const { data: hospitals = [] } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => hospitalService.getHospitals(),
  });
  const h = hospitals[0];
  if (!h) return null;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Hospital Profile & Agreement</h2>
        <p className="text-xs text-brand-muted">View network agreement status and TPA desk configuration.</p>
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-brand-teal">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <CardTitle>{h.name}</CardTitle>
              <CardDescription>{h.id} • {h.city}, {h.state}</CardDescription>
            </div>
          </div>
          <StatusBadge status={h.networkStatus} />
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-2 rounded-xl bg-slate-50 p-4">
            <div><p className="text-brand-muted">Address</p><p className="font-semibold">{h.address}</p></div>
            <div><p className="text-brand-muted">TPA Email</p><p className="font-semibold">{h.email}</p></div>
            <div><p className="text-brand-muted">Agreement Period</p><p className="font-semibold">{formatDate(h.agreementStartDate)} – {formatDate(h.agreementEndDate)}</p></div>
            <div><p className="text-brand-muted">Category & Beds</p><p className="font-semibold">{h.networkCategory} • {h.totalBeds} beds</p></div>
          </div>
          <div>
            <p className="font-bold mb-1.5">Empanelled Specialities</p>
            <div className="flex flex-wrap gap-1.5">
              {h.specialities.map((s) => <Badge key={s} variant="blue">{s}</Badge>)}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
