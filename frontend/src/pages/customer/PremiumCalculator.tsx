import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calculator, Info, Loader2 } from 'lucide-react';
import { usePlans } from '@/hooks/usePolicies';
import { premiumService } from '@/services/api/premiumService';
import type { PremiumQuoteResponse } from '@/types/policy';
import { INDIAN_CITIES } from '@/utils/constants';
import { formatINR } from '@/utils/currency';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LoadingSkeleton } from '@/components/common/EmptyState';

export const PremiumCalculator: React.FC = () => {
  const [params] = useSearchParams();
  const { data: plans = [], isLoading } = usePlans();

  const [customerAge, setCustomerAge] = useState(32);
  const [city, setCity] = useState('Bengaluru');
  const [coverType, setCoverType] = useState<'individual' | 'family'>('family');
  const [memberCount, setMemberCount] = useState(3);
  const [memberAgesText, setMemberAgesText] = useState('32, 30, 5');
  const [planId, setPlanId] = useState(params.get('plan') || 'PLAN-FAM-01');
  const [coverageAmount, setCoverageAmount] = useState(1000000);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [quote, setQuote] = useState<PremiumQuoteResponse | null>(null);
  const [calculating, setCalculating] = useState(false);

  if (isLoading) return <LoadingSkeleton />;

  const selectedPlan = plans.find((p) => p.id === planId) ?? plans[0];

  const toggleAddon = (id: string) => {
    setAddonIds((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  };

  const handleCalculate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCalculating(true);
    try {
      const ages = memberAgesText
        .split(',')
        .map((n) => Number(n.trim()))
        .filter((n) => !Number.isNaN(n) && n > 0);
      const res = await premiumService.calculateQuote({
        customerAge: Math.max(18, Number(customerAge) || 30),
        city,
        coverType,
        memberCount: coverType === 'individual' ? 1 : Math.max(2, Number(memberCount) || 2),
        memberAges: ages,
        coverageAmount,
        planId: selectedPlan.id,
        addonIds,
      });
      setQuote(res);
    } finally {
      setCalculating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Premium Calculator</h2>
        <p className="text-xs text-brand-muted">
          Interactive quotation tool backed by our deterministic mock pricing service (never calculated by an LLM).
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Policy Parameters</CardTitle>
            <CardDescription>Adjust details to generate an illustrative premium estimate</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCalculate} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="calc-plan">Select Plan</Label>
                  <Select
                    id="calc-plan"
                    value={selectedPlan.id}
                    onChange={(e) => {
                      setPlanId(e.target.value);
                      const next = plans.find((p) => p.id === e.target.value);
                      if (next) {
                        setCoverageAmount(next.defaultCoverage);
                        setAddonIds([]);
                      }
                    }}
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="calc-coverage">Coverage Amount (Sum Insured)</Label>
                  <Select
                    id="calc-coverage"
                    value={coverageAmount}
                    onChange={(e) => setCoverageAmount(Number(e.target.value))}
                  >
                    {selectedPlan.coverageOptions.map((amt) => (
                      <option key={amt} value={amt}>
                        {formatINR(amt)}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="calc-age">Customer Age</Label>
                  <Input
                    id="calc-age"
                    type="number"
                    min={18}
                    max={80}
                    value={customerAge}
                    onChange={(e) => setCustomerAge(Number(e.target.value))}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="calc-city">City</Label>
                  <Select id="calc-city" value={city} onChange={(e) => setCity(e.target.value)}>
                    {INDIAN_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="calc-type">Cover Type</Label>
                  <Select
                    id="calc-type"
                    value={coverType}
                    onChange={(e) => setCoverType(e.target.value as 'individual' | 'family')}
                  >
                    <option value="individual">Individual</option>
                    <option value="family">Family Floater</option>
                  </Select>
                </div>

                {coverType === 'family' && (
                  <div className="space-y-1.5">
                    <Label htmlFor="calc-members">Number of Family Members</Label>
                    <Input
                      id="calc-members"
                      type="number"
                      min={2}
                      max={7}
                      value={memberCount}
                      onChange={(e) => setMemberCount(Number(e.target.value))}
                    />
                  </div>
                )}
              </div>

              {coverType === 'family' && (
                <div className="space-y-1.5">
                  <Label htmlFor="calc-ages">Family Member Ages (comma separated)</Label>
                  <Input
                    id="calc-ages"
                    value={memberAgesText}
                    onChange={(e) => setMemberAgesText(e.target.value)}
                    placeholder="e.g., 32, 30, 5"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Optional Add-ons</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {selectedPlan.addons.map((addon) => {
                    const checked = addonIds.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition-all ${
                          checked ? 'border-brand-blue bg-blue-50/40' : 'border-brand-border bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          className="mt-0.5 rounded border-slate-300"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between gap-2 font-bold text-brand-text">
                            <span>{addon.name}</span>
                            <span className="text-brand-teal">{formatINR(addon.annualPrice)}</span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-brand-muted">{addon.description}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={calculating}>
                {calculating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Calculator className="h-4 w-4" />
                )}
                {calculating ? 'Calculating...' : 'Calculate Premium'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 h-fit">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Quotation Summary</CardTitle>
              <Badge variant="warning">Estimate Only</Badge>
            </div>
            <CardDescription>
              {quote ? `Ref: ${quote.quoteReference}` : 'Click Calculate Premium to generate an estimate'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!quote ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-brand-muted">
                Select your coverage details and press <strong>Calculate Premium</strong> to see a
                transparent breakdown of base premium, age loading, add-ons, discount, and GST.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-xs">
                  <p className="font-bold text-brand-navy">{quote.planName}</p>
                  <div className="flex justify-between">
                    <span className="text-brand-muted">Base Premium</span>
                    <span className="font-semibold">{formatINR(quote.basePremium)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-muted">Age & Location Factor</span>
                    <span className="font-semibold">{formatINR(quote.ageLoading)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-muted">Add-on Premium</span>
                    <span className="font-semibold">{formatINR(quote.addonPremium)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-muted">Family Discount</span>
                    <span className="font-semibold text-status-success">
                      -{formatINR(quote.discount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-brand-muted">GST ({quote.taxRatePercent}% configured)</span>
                    <span className="font-semibold">{formatINR(quote.taxAmount)}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2.5 flex justify-between items-baseline">
                    <span className="font-bold text-brand-navy">Total Estimated Premium</span>
                    <span className="text-2xl font-extrabold text-brand-navy">
                      {formatINR(quote.totalEstimatedPremium)}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] text-amber-900">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{quote.disclaimer}</span>
                </div>

                <Button asChild className="w-full" variant="navy">
                  <Link
                    to={`/customer/apply?plan=${selectedPlan.id}&coverage=${coverageAmount}&premium=${quote.totalEstimatedPremium}`}
                  >
                    Proceed to Application
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
