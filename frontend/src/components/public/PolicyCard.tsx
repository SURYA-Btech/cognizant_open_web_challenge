import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import type { PolicyCardPayload, SamplePolicy } from '@/services/public/types';
import { formatINR } from '@/utils/currency';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/utils/cn';

interface PolicyCardProps {
  policy: SamplePolicy;
  estimatedAnnualPremium?: number;
  selectedSumInsured?: number;
  matchReason?: string;
  onCompareToggle?: (id: string) => void;
  isSelectedForCompare?: boolean;
  compact?: boolean;
}

export const PolicyCard: React.FC<PolicyCardProps> = ({
  policy,
  estimatedAnnualPremium,
  selectedSumInsured,
  matchReason,
  onCompareToggle,
  isSelectedForCompare = false,
  compact = false,
}) => {
  const displayPremium = estimatedAnnualPremium ?? policy.baseAnnualPremium;
  const displayCover = selectedSumInsured ?? policy.defaultSumInsured;
  const prompt = `Explain the ${policy.name} (${policy.insurer}) health insurance policy — its benefits, waiting periods, exclusions, and who it suits best.`;

  return (
    <div
      className={cn(
        'flex h-full flex-col rounded-2xl border bg-white p-5 shadow-card transition-all hover:shadow-card-hover',
        isSelectedForCompare ? 'border-brand-blue ring-2 ring-brand-blue/15' : 'border-brand-border',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="navy">{policy.category}</Badge>
            {policy.isPopular && <Badge variant="teal">Popular Choice</Badge>}
            <span className="text-[10px] font-medium text-brand-muted">Demo</span>
          </div>
          <h3 className="mt-2 text-base font-extrabold text-brand-navy">{policy.name}</h3>
          <p className="text-xs font-medium text-brand-muted">{policy.insurer}</p>
        </div>

        <div className="text-right shrink-0">
          <p className="text-[10px] font-medium text-brand-muted">Est. Annual</p>
          <p className="text-lg font-extrabold text-brand-blue">{formatINR(displayPremium)}</p>
          <p className="text-[10px] font-semibold text-brand-teal">
            {formatINR(displayCover, true)} cover
          </p>
        </div>
      </div>

      {!compact && <p className="mt-2.5 text-xs leading-relaxed text-brand-muted">{policy.tagline}</p>}

      {matchReason && (
        <div className="mt-3 rounded-xl border border-teal-100 bg-teal-50/70 px-3 py-2 text-[11px] font-medium text-teal-900">
          {matchReason}
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-brand-navy">
          <Clock className="h-3 w-3 text-brand-blue" />
          PED: {policy.pedWaitingPeriod}
        </span>
        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-medium text-brand-navy">
          Room: {policy.roomRentLimit}
        </span>
      </div>

      <div className="mt-4 flex-1 space-y-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-navy">
            Key Benefits
          </p>
          <ul className="mt-1.5 space-y-1.5 text-xs text-brand-text">
            {policy.keyBenefits.slice(0, compact ? 3 : 4).map((b) => (
              <li key={b} className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {!compact && policy.exclusions.length > 0 && (
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              Important Exclusions
            </p>
            <ul className="mt-1.5 space-y-1 text-[11px] text-brand-muted">
              {policy.exclusions.slice(0, 2).map((ex) => (
                <li key={ex} className="flex items-start gap-1.5">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                  <span>{ex}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-3.5">
        <Button asChild size="sm" variant="default" className="flex-1">
          <Link to={`/assistant?prompt=${encodeURIComponent(prompt)}`}>
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI About Plan
          </Link>
        </Button>
        {onCompareToggle && (
          <Button
            type="button"
            size="sm"
            variant={isSelectedForCompare ? 'teal' : 'outline'}
            onClick={() => onCompareToggle(policy.id)}
          >
            {isSelectedForCompare ? 'Added' : 'Compare'}
          </Button>
        )}
      </div>
    </div>
  );
};

export const CompactPolicySummaryCard: React.FC<{ card: PolicyCardPayload }> = ({ card }) => {
  const prompt = `Tell me more about ${card.name} by ${card.insurer}, including waiting periods and exclusions.`;
  return (
    <div className="flex flex-col rounded-2xl border border-brand-border bg-white p-4 shadow-sm transition-shadow hover:shadow-card">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-teal">
            {card.insurer}
          </p>
          <h4 className="text-sm font-extrabold text-brand-navy">{card.name}</h4>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs font-extrabold text-brand-blue">
            {formatINR(card.estimatedPremium)}/yr
          </p>
          <p className="text-[10px] font-medium text-brand-muted">
            {formatINR(card.sumInsured, true)} cover
          </p>
        </div>
      </div>

      <p className="mt-1.5 text-[11px] font-medium text-brand-muted">Wait: {card.waitingPeriod}</p>

      <ul className="mt-2.5 flex-1 space-y-1 text-xs text-brand-text">
        {card.highlights.map((h) => (
          <li key={h} className="flex items-start gap-1.5">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
            <span>{h}</span>
          </li>
        ))}
      </ul>

      {card.exclusions && card.exclusions.length > 0 && (
        <p className="mt-2.5 rounded-lg bg-amber-50/70 px-2.5 py-1.5 text-[10px] text-amber-900">
          <strong>Note:</strong> {card.exclusions[0]}
        </p>
      )}

      <Link
        to={`/assistant?prompt=${encodeURIComponent(prompt)}`}
        className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-blue hover:underline"
      >
        <Sparkles className="h-3 w-3" />
        Ask AI for full breakdown →
      </Link>
    </div>
  );
};
