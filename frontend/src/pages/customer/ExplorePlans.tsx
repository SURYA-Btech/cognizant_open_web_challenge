import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, Scale, ShieldAlert } from 'lucide-react';
import { usePlans } from '@/hooks/usePolicies';
import type { InsurancePlan, PlanCategory } from '@/types/policy';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { formatINR } from '@/utils/currency';
import { useToast } from '@/context/ToastContext';

const CATEGORIES: Array<'All' | PlanCategory> = [
  'All',
  'Individual Health Insurance',
  'Family Floater Insurance',
  'Senior Citizen Health Insurance',
  'Personal Accident Insurance',
  'Corporate Group Insurance',
];

export const ExplorePlans: React.FC = () => {
  const { data: plans = [], isLoading } = usePlans();
  const { toast } = useToast();
  const [category, setCategory] = useState<'All' | PlanCategory>('All');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<InsurancePlan | null>(null);
  const [showCompare, setShowCompare] = useState(false);

  if (isLoading) return <LoadingSkeleton />;

  const filtered = category === 'All' ? plans : plans.filter((p) => p.category === category);
  const comparePlans = plans.filter((p) => compareIds.includes(p.id));

  const toggleCompare = (planId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(planId)) return prev.filter((id) => id !== planId);
      if (prev.length >= 3) {
        toast({
          title: 'Maximum 3 plans',
          description: 'Remove one plan before adding another to compare.',
          variant: 'warning',
        });
        return prev;
      }
      return [...prev, planId];
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-brand-navy">Explore Insurance Plans</h2>
          <p className="text-xs text-brand-muted">
            Compare health, family, senior citizen, accident, and corporate plans. Premiums shown
            are illustrative demo data only.
          </p>
        </div>
        {compareIds.length >= 2 && (
          <Button variant="teal" size="sm" onClick={() => setShowCompare(true)}>
            <Scale className="h-4 w-4" />
            Compare ({compareIds.length}) Plans
          </Button>
        )}
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              category === cat
                ? 'bg-brand-navy text-white shadow-sm'
                : 'border border-brand-border bg-white text-brand-muted hover:text-brand-navy'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Plans Grid */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((plan) => {
          const isCompared = compareIds.includes(plan.id);
          return (
            <Card key={plan.id} className="flex flex-col p-5 transition-all hover:shadow-card-hover">
              <div className="flex items-start justify-between gap-2">
                <Badge variant={plan.category === 'Personal Accident Insurance' ? 'warning' : 'blue'}>
                  {plan.category === 'Personal Accident Insurance' && (
                    <ShieldAlert className="h-3 w-3" />
                  )}
                  {plan.category}
                </Badge>
                {plan.isFeatured && <Badge variant="teal">Featured</Badge>}
              </div>

              <h3 className="mt-3 text-lg font-extrabold text-brand-navy">{plan.name}</h3>
              <p className="mt-1 text-xs text-brand-muted">{plan.tagline}</p>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-brand-muted">
                    Starting Premium*
                  </p>
                  <p className="mt-0.5 text-lg font-extrabold text-brand-navy">
                    {formatINR(plan.startingPremiumAnnual)}
                    <span className="text-[11px] font-medium text-brand-muted">/yr</span>
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-brand-muted">
                    Coverage Options
                  </p>
                  <p className="mt-0.5 font-bold text-brand-text">
                    {formatINR(plan.coverageOptions[0], true)} –{' '}
                    {formatINR(plan.coverageOptions[plan.coverageOptions.length - 1], true)}
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-1 text-[11px] text-brand-muted">
                <p>
                  <strong className="text-brand-text">Eligible:</strong> {plan.eligibleMembers}
                </p>
                <p>
                  <strong className="text-brand-text">Waiting Period:</strong> {plan.waitingPeriod}
                </p>
              </div>

              <ul className="mt-4 flex-1 space-y-1.5 text-xs text-brand-text">
                {plan.keyBenefits.slice(0, 4).map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-status-success" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 grid grid-cols-3 gap-2">
                <Button variant="outline" size="sm" onClick={() => setSelectedPlan(plan)}>
                  Details
                </Button>
                <Button
                  variant={isCompared ? 'teal' : 'outline'}
                  size="sm"
                  onClick={() => toggleCompare(plan.id)}
                >
                  {isCompared ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
                  {isCompared ? 'Added' : 'Compare'}
                </Button>
                <Button asChild size="sm" variant="default">
                  <Link to={`/customer/apply?plan=${plan.id}`}>Apply Now</Link>
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Plan Details Modal */}
      <Dialog open={Boolean(selectedPlan)} onOpenChange={(o) => !o && setSelectedPlan(null)}>
        <DialogContent maxWidthClass="max-w-2xl">
          {selectedPlan && (
            <>
              <DialogHeader>
                <Badge variant="blue" className="w-fit mb-1">
                  {selectedPlan.category}
                </Badge>
                <DialogTitle>{selectedPlan.name}</DialogTitle>
                <DialogDescription>{selectedPlan.tagline}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-3">
                  <div>
                    <p className="text-brand-muted">Room Rent</p>
                    <p className="font-bold">{selectedPlan.roomRentLimit}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Co-pay</p>
                    <p className="font-bold">{selectedPlan.copay}</p>
                  </div>
                  <div>
                    <p className="text-brand-muted">Illustrative Starting</p>
                    <p className="font-bold text-brand-navy">
                      {formatINR(selectedPlan.startingPremiumAnnual)}/yr
                    </p>
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-brand-navy mb-1.5">Key Benefits</h4>
                  <ul className="space-y-1">
                    {selectedPlan.keyBenefits.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-status-success mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-brand-navy mb-1.5">Exclusions</h4>
                  <ul className="list-disc pl-5 space-y-1 text-brand-muted">
                    {selectedPlan.exclusions.map((ex) => (
                      <li key={ex}>{ex}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold text-brand-navy mb-1.5">Optional Add-ons</h4>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {selectedPlan.addons.map((a) => (
                      <div key={a.id} className="rounded-lg border border-slate-200 p-2.5">
                        <div className="flex justify-between font-semibold">
                          <span>{a.name}</span>
                          <span className="text-brand-teal">{formatINR(a.annualPrice)}/yr</span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-brand-muted">{a.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button asChild variant="outline">
                    <Link to={`/customer/calculator?plan=${selectedPlan.id}`}>
                      Calculate Estimate
                    </Link>
                  </Button>
                  <Button asChild>
                    <Link to={`/customer/apply?plan=${selectedPlan.id}`}>Proceed to Apply</Link>
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Plan Comparison Modal */}
      <Dialog open={showCompare} onOpenChange={setShowCompare}>
        <DialogContent maxWidthClass="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Plan Comparison</DialogTitle>
            <DialogDescription>
              Side-by-side comparison of selected plans (illustrative demo data).
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-slate-50">
                <tr>
                  <th className="p-3 font-bold text-brand-muted">Feature</th>
                  {comparePlans.map((p) => (
                    <th key={p.id} className="p-3 font-bold text-brand-navy">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-3 font-semibold text-brand-muted">Category</td>
                  {comparePlans.map((p) => (
                    <td key={p.id} className="p-3">{p.category}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-brand-muted">Starting Premium*</td>
                  {comparePlans.map((p) => (
                    <td key={p.id} className="p-3 font-extrabold text-brand-navy">
                      {formatINR(p.startingPremiumAnnual)}/yr
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-brand-muted">Coverage Range</td>
                  {comparePlans.map((p) => (
                    <td key={p.id} className="p-3">
                      {formatINR(p.coverageOptions[0], true)} –{' '}
                      {formatINR(p.coverageOptions[p.coverageOptions.length - 1], true)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-brand-muted">Eligible Members</td>
                  {comparePlans.map((p) => (
                    <td key={p.id} className="p-3">{p.eligibleMembers}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-brand-muted">Waiting Period</td>
                  {comparePlans.map((p) => (
                    <td key={p.id} className="p-3">{p.waitingPeriod}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-brand-muted">Room Rent</td>
                  {comparePlans.map((p) => (
                    <td key={p.id} className="p-3">{p.roomRentLimit}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3 font-semibold text-brand-muted">Co-pay</td>
                  {comparePlans.map((p) => (
                    <td key={p.id} className="p-3">{p.copay}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
