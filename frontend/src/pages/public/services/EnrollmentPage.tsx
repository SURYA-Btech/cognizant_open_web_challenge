import React from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, ShieldPlus, Sparkles } from 'lucide-react';
import { ServicePageHeader } from '@/components/public/ServicePageHeader';
import { PolicyCard } from '@/components/public/PolicyCard';
import { EmptyState, LoadingIndicator } from '@/components/shared/FeedbackStates';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import {
  policyExplorerService,
  type PolicyFilterCriteria,
  type ScoredPolicyOption,
} from '@/services/public/policyExplorerService';
import { formatINR } from '@/utils/currency';

export const EnrollmentPage: React.FC = () => {
  const [criteria, setCriteria] = React.useState<PolicyFilterCriteria>({
    age: 34,
    planType: 'family',
    members: 4,
    sumInsured: 1000000,
    durationYears: 1,
    requirement: '',
  });
  const [results, setResults] = React.useState<ScoredPolicyOption[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [compareIds, setCompareIds] = React.useState<string[]>([]);

  const runExplore = React.useCallback(async (nextCriteria: PolicyFilterCriteria) => {
    setLoading(true);
    try {
      const data = await policyExplorerService.explorePolicies(nextCriteria);
      setResults(data);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void runExplore(criteria);
    // Initial load only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(0, 4),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runExplore(criteria);
  };

  return (
    <div className="min-h-screen bg-brand-surface pb-16">
      <ServicePageHeader
        icon={ShieldPlus}
        eyebrow="New Insurance Assistance"
        title="Explore Health Insurance Plans"
        description="Share your age, coverage type, family size, and preferred sum insured to discover suitable demonstration policy options with estimated annual premiums."
        badge="Demonstration Data • Not Official Quotes"
        askPrompt={`Suggest a health insurance policy for a ${criteria.planType} plan (${criteria.planType === 'family' ? `${criteria.members} members` : '1 member'}, age ${criteria.age}, ${formatINR(criteria.sumInsured, true)} cover) and calculate the estimated premium.`}
        askLabel="Ask AI for Recommendations"
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {/* Filter form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-brand-border bg-white p-6 shadow-card"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <div className="space-y-1.5">
              <Label htmlFor="enr-age">Eldest Age</Label>
              <Input
                id="enr-age"
                type="number"
                min={18}
                max={80}
                value={criteria.age}
                onChange={(e) =>
                  setCriteria((c) => ({ ...c, age: Math.max(18, Math.min(80, Number(e.target.value) || 18)) }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="enr-type">Coverage Type</Label>
              <Select
                id="enr-type"
                value={criteria.planType}
                onChange={(e) =>
                  setCriteria((c) => ({
                    ...c,
                    planType: e.target.value as PolicyFilterCriteria['planType'],
                    members: e.target.value === 'family' ? Math.max(2, c.members) : 1,
                  }))
                }
              >
                <option value="individual">Individual</option>
                <option value="family">Family Floater</option>
                <option value="senior">Senior Citizen</option>
                <option value="accident">Accident Cover</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="enr-members">Family Members</Label>
              <Input
                id="enr-members"
                type="number"
                min={criteria.planType === 'family' ? 2 : 1}
                max={8}
                disabled={criteria.planType !== 'family'}
                value={criteria.planType === 'family' ? criteria.members : 1}
                onChange={(e) =>
                  setCriteria((c) => ({ ...c, members: Math.max(2, Math.min(8, Number(e.target.value) || 2)) }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="enr-sum">Sum Insured</Label>
              <Select
                id="enr-sum"
                value={criteria.sumInsured}
                onChange={(e) => setCriteria((c) => ({ ...c, sumInsured: Number(e.target.value) }))}
              >
                <option value={500000}>₹5 Lakh</option>
                <option value={1000000}>₹10 Lakh</option>
                <option value={1500000}>₹15 Lakh</option>
                <option value={2500000}>₹25 Lakh</option>
                <option value={5000000}>₹50 Lakh</option>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="enr-dur">Duration</Label>
              <Select
                id="enr-dur"
                value={criteria.durationYears}
                onChange={(e) =>
                  setCriteria((c) => ({ ...c, durationYears: Number(e.target.value) as 1 | 2 | 3 }))
                }
              >
                <option value={1}>1 Year</option>
                <option value={2}>2 Years (6% off)</option>
                <option value={3}>3 Years (10% off)</option>
              </Select>
            </div>

            <div className="flex items-end">
              <Button type="submit" variant="navy" className="w-full">
                Find Plans
              </Button>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="enr-req">General Requirements (Optional)</Label>
              <Input
                id="enr-req"
                placeholder="e.g. Low waiting period, no room rent cap, maternity, budget-friendly"
                value={criteria.requirement}
                onChange={(e) => setCriteria((c) => ({ ...c, requirement: e.target.value }))}
              />
            </div>
            {compareIds.length >= 2 && (
              <Button asChild variant="teal">
                <Link to={`/services/policy-comparison?ids=${compareIds.join(',')}`}>
                  <GitCompare className="h-4 w-4" />
                  Compare Selected ({compareIds.length})
                </Link>
              </Button>
            )}
          </div>
        </form>

        {/* Results */}
        {loading ? (
          <LoadingIndicator label="Insurance Policy Agent is matching sample plans..." />
        ) : results.length === 0 ? (
          <EmptyState
            title="No matching sample policies"
            description="Try adjusting the plan type or sum insured tier to explore available demonstration policies."
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold text-brand-navy">
                Showing {results.length} suitable sample plan{results.length > 1 ? 's' : ''}
              </p>
              <p className="text-xs text-brand-muted">
                All plans below are clearly labelled demonstration examples.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {results.map((item) => (
                <PolicyCard
                  key={item.policy.id}
                  policy={item.policy}
                  estimatedAnnualPremium={item.estimatedAnnualPremium}
                  selectedSumInsured={criteria.sumInsured}
                  matchReason={item.matchReason}
                  onCompareToggle={handleToggleCompare}
                  isSelectedForCompare={compareIds.includes(item.policy.id)}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-5">
              <div>
                <p className="text-sm font-bold text-brand-navy">Not sure which plan fits best?</p>
                <p className="text-xs text-brand-muted">
                  Ask our Coordinator Agent to weigh coverage, waiting periods, and estimated cost together.
                </p>
              </div>
              <Button asChild className="ai-gradient-blue-teal border-0 text-white">
                <Link to="/assistant?prompt=Suggest%20a%20health%20insurance%20policy%20for%20a%20family%20of%20four%20and%20calculate%20the%20estimated%20premium.">
                  <Sparkles className="h-4 w-4" />
                  Chat With AI Advisor
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
