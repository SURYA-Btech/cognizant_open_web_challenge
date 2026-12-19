import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ServiceCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  to: string;
  badge?: string;
  className?: string;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  icon: Icon,
  title,
  description,
  to,
  badge,
  className,
}) => (
  <Link
    to={to}
    className={cn(
      'group flex flex-col rounded-2xl border border-brand-border bg-white p-5 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-card-hover',
      className,
    )}
  >
    <div className="flex items-start justify-between gap-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand-blue transition-colors group-hover:bg-brand-blue group-hover:text-white">
        <Icon className="h-5 w-5" />
      </div>
      {badge && (
        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-teal">
          {badge}
        </span>
      )}
    </div>
    <h3 className="mt-3.5 text-sm font-bold text-brand-navy">{title}</h3>
    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-brand-muted">{description}</p>
    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-blue">
      Open Tool
      <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </span>
  </Link>
);
