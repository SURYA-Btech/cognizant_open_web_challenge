import React from 'react';
import { ArrowRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  accent?: 'blue' | 'teal' | 'navy';
  onAction: () => void;
  className?: string;
}

const ACCENT_MAP = {
  blue: {
    iconWrap: 'bg-blue-50 text-brand-blue group-hover:bg-brand-blue group-hover:text-white',
    link: 'text-brand-blue',
    ring: 'hover:border-blue-200',
  },
  teal: {
    iconWrap: 'bg-teal-50 text-brand-teal group-hover:bg-brand-teal group-hover:text-white',
    link: 'text-brand-teal',
    ring: 'hover:border-teal-200',
  },
  navy: {
    iconWrap: 'bg-slate-100 text-brand-navy group-hover:bg-brand-navy group-hover:text-white',
    link: 'text-brand-navy',
    ring: 'hover:border-slate-300',
  },
};

export const FeatureCard: React.FC<FeatureCardProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel = 'Ask AI Assistant',
  accent = 'blue',
  onAction,
  className,
}) => {
  const styles = ACCENT_MAP[accent];
  return (
    <div
      className={cn(
        'group flex h-full flex-col rounded-2xl border border-brand-border bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover',
        styles.ring,
        className,
      )}
    >
      <div
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-xl transition-colors duration-200',
          styles.iconWrap,
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-base font-bold tracking-tight text-brand-navy">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">{description}</p>
      <button
        type="button"
        onClick={onAction}
        className={cn(
          'mt-5 inline-flex items-center gap-1.5 text-xs font-bold transition-all group-hover:gap-2.5',
          styles.link,
        )}
      >
        {actionLabel}
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
