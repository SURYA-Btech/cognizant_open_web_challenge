import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ServicePageHeaderProps {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  badge?: string;
  askPrompt?: string;
  askLabel?: string;
}

export const ServicePageHeader: React.FC<ServicePageHeaderProps> = ({
  icon: Icon,
  eyebrow,
  title,
  description,
  badge = 'Demonstration Data',
  askPrompt,
  askLabel = 'Explain with AI',
}) => (
  <div className="border-b border-brand-border bg-white">
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted transition-colors hover:text-brand-navy"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
        {badge && (
          <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-[11px] font-semibold text-brand-teal">
            {badge}
          </span>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ai-gradient-blue-teal text-white shadow-sm">
            <Icon className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-blue">
              {eyebrow}
            </p>
            <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
              {title}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-brand-muted">
              {description}
            </p>
          </div>
        </div>

        {askPrompt && (
          <Button asChild size="default" className="ai-gradient-blue-teal shrink-0 border-0 text-white hover:opacity-95">
            <Link to={`/assistant?prompt=${encodeURIComponent(askPrompt)}`}>
              <Sparkles className="h-4 w-4" />
              {askLabel}
            </Link>
          </Button>
        )}
      </div>
    </div>
  </div>
);
