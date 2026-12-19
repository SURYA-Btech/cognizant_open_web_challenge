import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Building2, CheckCircle2, Info, MapPin, Phone, Search } from 'lucide-react';
import { hospitalService } from '@/services/api/hospitalService';
import type { Hospital } from '@/types/hospital';
import { Card } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Badge } from '@/components/ui/badge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { INDIAN_CITIES, TREATMENT_CATEGORIES } from '@/utils/constants';
import { useToast } from '@/context/ToastContext';

export const HospitalDirectory: React.FC = () => {
  const { data: hospitals = [], isLoading } = useQuery({
    queryKey: ['hospitals'],
    queryFn: () => hospitalService.getHospitals(),
  });
  const { toast } = useToast();

  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All');
  const [speciality, setSpeciality] = useState('All');
  const [cashlessOnly, setCashlessOnly] = useState(false);
  const [selected, setSelected] = useState<Hospital | null>(null);

  const filtered = useMemo(
    () =>
      hospitals.filter((h) => {
        if (city !== 'All' && h.city !== city) return false;
        if (speciality !== 'All' && !h.specialities.includes(speciality)) return false;
        if (cashlessOnly && !h.cashlessAvailable) return false;
        if (
          query.trim() &&
          !`${h.name} ${h.city} ${h.address}`.toLowerCase().includes(query.toLowerCase())
        ) {
          return false;
        }
        return true;
      }),
    [hospitals, query, city, speciality, cashlessOnly],
  );

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Network Hospitals</h2>
        <p className="text-xs text-brand-muted">
          Search fictional network hospitals and cashless availability. Network status does not
          automatically guarantee treatment coverage.
        </p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search hospital name..."
              className="pl-9 text-xs"
            />
          </div>
          <Select value={city} onChange={(e) => setCity(e.target.value)} className="text-xs">
            <option value="All">All Cities</option>
            {INDIAN_CITIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
          <Select
            value={speciality}
            onChange={(e) => setSpeciality(e.target.value)}
            className="text-xs"
          >
            <option value="All">All Specialities</option>
            {TREATMENT_CATEGORIES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </Select>
          <label className="flex items-center gap-2 rounded-lg border border-brand-border bg-slate-50 px-3 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={cashlessOnly}
              onChange={(e) => setCashlessOnly(e.target.checked)}
            />
            Cashless available only
          </label>
        </div>
      </Card>

      <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50/50 px-4 py-2.5 text-[11px] text-brand-navy">
        <Info className="h-4 w-4 shrink-0 text-brand-blue" />
        <span>
          All hospitals listed are fictional demo facilities. Coverage eligibility depends on your
          policy terms, waiting periods, and pre-authorization approval.
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((h) => (
          <Card key={h.id} className="flex flex-col p-5 transition-shadow hover:shadow-card-hover">
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-brand-teal">
                <Building2 className="h-5 w-5" />
              </div>
              <StatusBadge status={h.networkStatus} />
            </div>
            <h3 className="mt-3 text-base font-bold text-brand-navy">{h.name}</h3>
            <p className="mt-1 flex items-start gap-1.5 text-xs text-brand-muted">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{h.address}</span>
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-brand-muted">
              <Phone className="h-3.5 w-3.5 shrink-0" />
              <span>{h.phone}</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {h.specialities.slice(0, 3).map((s) => (
                <Badge key={s} variant="default">{s}</Badge>
              ))}
              {h.cashlessAvailable && (
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" />
                  Cashless Facility
                </Badge>
              )}
            </div>
            <div className="mt-4 flex flex-1 items-end gap-2 pt-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => setSelected(h)}>
                View Hospital
              </Button>
              <Button
                variant="teal"
                size="sm"
                className="flex-1"
                onClick={() =>
                  toast({
                    title: h.cashlessAvailable ? 'Policy MS-10021: In-Network' : 'Reimbursement Only',
                    description: h.cashlessAvailable
                      ? `${h.name} accepts pre-auth requests. Coverage still subject to review.`
                      : `${h.name} does not offer cashless billing currently.`,
                    variant: h.cashlessAvailable ? 'success' : 'warning',
                  })
                }
              >
                Check Eligibility
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={Boolean(selected)} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent maxWidthClass="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <DialogTitle>{selected.name}</DialogTitle>
                </div>
                <DialogDescription>
                  {selected.city}, {selected.state} • {selected.networkCategory}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-2">
                  <StatusBadge status={selected.networkStatus} />
                  <StatusBadge status={selected.agreementStatus} />
                </div>
                <p><strong>Address:</strong> {selected.address}</p>
                <p><strong>Contact:</strong> {selected.phone} • {selected.email}</p>
                <p><strong>Capacity:</strong> {selected.totalBeds} beds</p>
                <div>
                  <p className="font-bold mb-1">Specialities</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.specialities.map((s) => (
                      <Badge key={s} variant="blue">{s}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="font-bold mb-1">Applicable Plan Categories</p>
                  <ul className="list-disc pl-5 text-brand-muted space-y-0.5">
                    {selected.applicablePlanCategories.length
                      ? selected.applicablePlanCategories.map((c) => <li key={c}>{c}</li>)
                      : <li>None (Out of Network)</li>}
                  </ul>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
