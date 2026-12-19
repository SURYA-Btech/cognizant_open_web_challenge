import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/utils/cn';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'navy' | 'blue' | 'teal' | 'success' | 'warning' | 'error';
  trend?: string;
  className?: string;
}

const toneClasses = {
  navy: 'bg-brand-navy/10 text-brand-navy',
  blue: 'bg-blue-50 text-brand-blue',
  teal: 'bg-teal-50 text-brand-teal',
  success: 'bg-emerald-50 text-status-success',
  warning: 'bg-amber-50 text-status-warning',
  error: 'bg-red-50 text-status-error',
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'blue',
  trend,
  className,
}) => (
  <Card className={cn('p-5 transition-shadow hover:shadow-card-hover', className)}>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">{title}</p>
        <p className="mt-2 text-2xl font-extrabold tracking-tight text-brand-text">{value}</p>
        {(subtitle || trend) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-brand-muted">
            {trend && (
              <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                {trend}
              </span>
            )}
            {subtitle && <span>{subtitle}</span>}
          </div>
        )}
      </div>
      <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', toneClasses[tone])}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </Card>
);
