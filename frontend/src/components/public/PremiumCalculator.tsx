import React from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Sparkles } from 'lucide-react';
import {
  calculateEstimateSync,
  type PremiumEstimatorInput,
} from '@/services/public/premiumEstimatorService';
import { PremiumBreakdown } from './PremiumBreakdown';
import { Button } from '@/components/ui/button';
import { Label, Select } from '@/components/ui/input';
import { formatINR } from '@/utils/currency';
import { cn } from '@/utils/cn';

const COVERAGE_TIERS = [300000, 500000, 1000000, 1500000, 2500000, 5000000];

const DEFAULT_INPUT: PremiumEstimatorInput = {
  age: 34,
  planType: 'family',
  memberCount: 4,
  sumInsured: 1000000,
  durationYears: 1,
  cityTier: 'metro',
  includeCriticalIllness: false,
  includeAccidentCover: false,
  includeOpdPack: false,
  deductible: 0,
};

export const PublicPremiumCalculator: React.FC = () => {
  const [input, setInput] = React.useState<PremiumEstimatorInput>(DEFAULT_INPUT);
  const result = React.useMemo(() => calculateEstimateSync(input), [input]);

  const aiExplainPrompt = `Explain why the estimated premium is ${formatINR(
    result.totalEstimated,
  )} for a ${input.planType} plan (${input.planType === 'family' ? `${input.memberCount} members` : '1 adult'}, eldest age ${input.age}, ${formatINR(
    input.sumInsured,
    true,
  )} cover, ${input.durationYears}-year term, ${input.cityTier} city) and suggest ways to optimize the cost.`;

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left Interactive Controls */}
      <div className="space-y-5 rounded-3xl border border-brand-border bg-white p-6 shadow-card lg:col-span-5">
        <div className="flex items-center justify-between border-b border-brand-border pb-3">
          <div>
            <h2 className="text-base font-extrabold text-brand-navy">Coverage Preferences</h2>
            <p className="text-[11px] text-brand-muted">Estimate updates live as you adjust inputs</p>
          </div>
          <button
            type="button"
            onClick={() => setInput(DEFAULT_INPUT)}
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-brand-muted hover:bg-slate-100 hover:text-brand-navy"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        {/* Plan Type Toggle */}
        <div className="space-y-2">
          <Label>Plan Type</Label>
          <div className="grid grid-cols-2 gap-2">
            {(['individual', 'family'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() =>
                  setInput((prev) => ({
                    ...prev,
                    planType: type,
                    memberCount: type === 'individual' ? 1 : Math.max(2, prev.memberCount),
                  }))
                }
                className={cn(
                  'rounded-xl border px-3 py-2.5 text-xs font-bold transition-all',
                  input.planType === type
                    ? 'border-brand-blue bg-blue-50 text-brand-blue shadow-sm'
                    : 'border-brand-border bg-white text-brand-muted hover:bg-slate-50',
                )}
              >
                {type === 'individual' ? 'Individual Plan' : 'Family Floater'}
              </button>
            ))}
          </div>
        </div>

        {/* Age Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="calc-age">Eldest Insured Age</Label>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-extrabold text-brand-blue">
              {input.age} yrs
            </span>
          </div>
          <input
            id="calc-age"
            type="range"
            min={18}
            max={75}
            value={input.age}
            onChange={(e) => setInput((prev) => ({ ...prev, age: Number(e.target.value) }))}
            className="w-full accent-brand-blue"
          />
          <div className="flex justify-between text-[10px] text-brand-muted">
            <span>18 yrs</span>
            <span>45 yrs</span>
            <span>75 yrs</span>
          </div>
        </div>

        {/* Member count for family */}
        {input.planType === 'family' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="calc-members">Number of Family Members</Label>
              <span className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-extrabold text-brand-teal">
                {input.memberCount} members
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setInput((prev) => ({ ...prev, memberCount: n }))}
                  className={cn(
                    'rounded-lg border py-2 text-xs font-bold transition-colors',
                    input.memberCount === n
                      ? 'border-brand-teal bg-teal-50 text-brand-teal'
                      : 'border-brand-border text-brand-muted hover:bg-slate-50',
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sum Insured */}
        <div className="space-y-2">
          <Label htmlFor="calc-sum">Sum Insured (Coverage Amount)</Label>
          <div className="grid grid-cols-3 gap-2">
            {COVERAGE_TIERS.map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setInput((prev) => ({ ...prev, sumInsured: tier }))}
                className={cn(
                  'rounded-lg border py-2 text-xs font-bold transition-colors',
                  input.sumInsured === tier
                    ? 'border-brand-navy bg-brand-navy text-white'
                    : 'border-brand-border text-brand-navy hover:bg-slate-50',
                )}
              >
                {formatINR(tier, true)}
              </button>
            ))}
          </div>
        </div>

        {/* Duration & City Tier */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="calc-duration">Policy Duration</Label>
            <Select
              id="calc-duration"
              value={input.durationYears}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  durationYears: Number(e.target.value) as 1 | 2 | 3,
                }))
              }
            >
              <option value={1}>1 Year</option>
              <option value={2}>2 Years (6% savings)</option>
              <option value={3}>3 Years (10% savings)</option>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="calc-city">City Tier</Label>
            <Select
              id="calc-city"
              value={input.cityTier}
              onChange={(e) =>
                setInput((prev) => ({
                  ...prev,
                  cityTier: e.target.value as 'metro' | 'tier2' | 'tier3',
                }))
              }
            >
              <option value="metro">Metro City (+10%)</option>
              <option value="tier2">Tier-2 City (+4%)</option>
              <option value="tier3">Tier-3 / Other (0%)</option>
            </Select>
          </div>
        </div>

        {/* Voluntary Deductible */}
        <div className="space-y-1.5">
          <Label htmlFor="calc-deductible">Voluntary Deductible (Lowers Premium)</Label>
          <Select
            id="calc-deductible"
            value={input.deductible}
            onChange={(e) =>
              setInput((prev) => ({
                ...prev,
                deductible: Number(e.target.value) as 0 | 10000 | 25000,
              }))
            }
          >
            <option value={0}>₹0 — No Deductible</option>
            <option value={10000}>₹10,000 (~9% discount)</option>
            <option value={25000}>₹25,000 (~18% discount)</option>
          </Select>
        </div>

        {/* Optional Add-ons */}
        <div className="space-y-2">
          <Label>Optional Protection Add-ons</Label>
          <div className="space-y-2 text-xs">
            {[
              {
                key: 'includeCriticalIllness' as const,
                label: 'Critical Illness Rider',
                price: '+₹3,100/yr',
              },
              {
                key: 'includeAccidentCover' as const,
                label: 'Personal Accident Cover',
                price: '+₹1,400/yr',
              },
              {
                key: 'includeOpdPack' as const,
                label: 'OPD & Diagnostics Pack',
                price: '+₹2,600/yr',
              },
            ].map((addon) => (
              <label
                key={addon.key}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-brand-border bg-brand-surface px-3.5 py-2.5 transition-colors hover:border-blue-200"
              >
                <span className="flex items-center gap-2.5 font-semibold text-brand-navy">
                  <input
                    type="checkbox"
                    checked={input[addon.key]}
                    onChange={(e) =>
                      setInput((prev) => ({ ...prev, [addon.key]: e.target.checked }))
                    }
                    className="h-4 w-4 rounded accent-brand-blue"
                  />
                  {addon.label}
                </span>
                <span className="font-medium text-brand-muted">{addon.price}</span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Right Result Breakdown */}
      <div className="space-y-4 lg:col-span-7">
        <PremiumBreakdown data={result} showChart />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 px-5 py-4">
          <div className="max-w-md">
            <p className="text-xs font-bold text-brand-navy">
              Want the AI to explain these pricing factors?
            </p>
            <p className="text-[11px] text-brand-muted">
              Send this exact configuration to our Premium Calculation Agent for personalized tips.
            </p>
          </div>
          <Button asChild size="sm" className="ai-gradient-blue-teal border-0 text-white">
            <Link to={`/assistant?prompt=${encodeURIComponent(aiExplainPrompt)}`}>
              <Sparkles className="h-3.5 w-3.5" />
              Explain with AI
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};
