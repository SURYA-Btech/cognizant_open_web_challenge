import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, GitCompare, Sparkles } from 'lucide-react';
import { ServicePageHeader } from '@/components/public/ServicePageHeader';
import { PolicyComparisonTable } from '@/components/public/PolicyComparisonTable';
import { LoadingIndicator, EmptyState } from '@/components/shared/FeedbackStates';
import { Button } from '@/components/ui/button';
import { policyComparisonService } from '@/services/public/policyComparisonService';
import type { SamplePolicy } from '@/services/public/types';
import { cn } from '@/utils/cn';
import { formatINR } from '@/utils/currency';

export const PolicyComparisonPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [policies, setPolicies] = React.useState<SamplePolicy[]>([]);
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [diffOnly, setDiffOnly] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    void (async () => {
      const list = await policyComparisonService.getComparablePolicies();
      if (!active) return;
      setPolicies(list);
      const idsParam = searchParams.get('ids');
      if (idsParam) {
        const parsed = idsParam
          .split(',')
          .filter((id) => list.some((p) => p.id === id))
          .slice(0, 4);
        if (parsed.length >= 2) {
          setSelectedIds(parsed);
          setLoading(false);
          return;
        }
      }
      setSelectedIds(list.slice(0, 2).map((p) => p.id));
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const togglePolicy = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const selectedPolicies = React.useMemo(
    () => policies.filter((p) => selectedIds.includes(p.id)),
    [policies, selectedIds],
  );

  const rows = React.useMemo(
    () => policyComparisonService.buildComparisonRows(selectedPolicies),
    [selectedPolicies],
  );

  const comparePrompt =
    selectedPolicies.length >= 2
      ? `Compare ${selectedPolicies.map((p) => p.name).join(' vs ')} — highlight key differences in room rent limits, waiting periods, co-pay, exclusions, and overall value.`
      : 'Compare different health insurance policies.';

  return (
    <div className="min-h-screen bg-brand-surface pb-16">
      <ServicePageHeader
        icon={GitCompare}
        eyebrow="Policy Comparison"
        title="Compare Health Insurance Plans Side-by-Side"
        description="Select two to four sample policies to compare premiums, room rent limits, waiting periods, co-payments, deductibles, NCB benefits, network hospitals, and exclusions."
        badge="Demonstration Data"
        askPrompt={comparePrompt}
        askLabel="Explain with AI"
      />

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {loading ? (
          <LoadingIndicator label="Loading sample health insurance policies..." />
        ) : (
          <>
            {/* Selector Cards */}
            <div className="rounded-3xl border border-brand-border bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-extrabold text-brand-navy">
                    Select Policies to Compare (2–4 Plans)
                  </h2>
                  <p className="text-xs text-brand-muted">
                    {selectedIds.length} selected • Rows with differences are marked with a blue dot.
                  </p>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-brand-border bg-brand-surface px-3 py-1.5 text-xs font-semibold text-brand-navy">
                  <input
                    type="checkbox"
                    checked={diffOnly}
                    onChange={(e) => setDiffOnly(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-brand-blue"
                  />
                  Highlight Differences Only
                </label>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {policies.map((p) => {
                  const active = selectedIds.includes(p.id);
                  const disabled = !active && selectedIds.length >= 4;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => togglePolicy(p.id)}
                      className={cn(
                        'flex items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition-all',
                        active
                          ? 'border-brand-blue bg-blue-50/70 shadow-sm'
                          : 'border-brand-border bg-white hover:border-slate-300',
                        disabled && 'opacity-50 cursor-not-allowed',
                      )}
                    >
                      <div>
                        <p className="text-xs font-extrabold text-brand-navy">{p.name}</p>
                        <p className="text-[11px] text-brand-muted">
                          {p.category} • {formatINR(p.baseAnnualPremium)}/yr
                        </p>
                      </div>
                      <span
                        className={cn(
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                          active
                            ? 'border-brand-blue bg-brand-blue text-white'
                            : 'border-slate-300 bg-white',
                        )}
                      >
                        {active && <Check className="h-3.5 w-3.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedPolicies.length < 2 ? (
              <EmptyState
                title="Select at least 2 policies"
                description="Choose two or more sample health insurance plans above to view the side-by-side comparison matrix."
              />
            ) : (
              <>
                <PolicyComparisonTable
                  policies={selectedPolicies}
                  rows={rows}
                  highlightDifferencesOnly={diffOnly}
                />

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
                  <div>
                    <p className="text-sm font-bold text-brand-navy">
                      Want an AI summary of these differences?
                    </p>
                    <p className="text-xs text-brand-muted">
                      Our Policy Comparison Agent can translate trade-offs into plain recommendations.
                    </p>
                  </div>
                  <Button asChild className="ai-gradient-blue-teal border-0 text-white">
                    <Link to={`/assistant?prompt=${encodeURIComponent(comparePrompt)}`}>
                      <Sparkles className="h-4 w-4" />
                      Explain with AI
                    </Link>
                  </Button>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
