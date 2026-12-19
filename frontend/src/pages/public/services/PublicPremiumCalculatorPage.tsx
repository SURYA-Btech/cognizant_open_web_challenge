import React from 'react';
import { Calculator } from 'lucide-react';
import { ServicePageHeader } from '@/components/public/ServicePageHeader';
import { PublicPremiumCalculator } from '@/components/public/PremiumCalculator';

export const PublicPremiumCalculatorPage: React.FC = () => (
  <div className="min-h-screen bg-brand-surface pb-16">
    <ServicePageHeader
      icon={Calculator}
      eyebrow="Smart Premium Calculator"
      title="Estimate Your Health Insurance Premium"
      description="Adjust age, family size, sum insured, tenure, city tier, and add-ons to see a live deterministic premium breakdown with pricing factor explanations."
      badge="Illustrative Estimate Only"
      askPrompt="Calculate my insurance premium for a family of 4 with 10 lakh coverage and explain ways to save."
      askLabel="Ask Premium Agent"
    />

    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <PublicPremiumCalculator />
    </div>
  </div>
);
