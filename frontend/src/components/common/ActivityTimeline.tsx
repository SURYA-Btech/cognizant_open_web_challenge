import React from 'react';
import { AlertTriangle, CheckCircle2, Circle, Clock, XCircle } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatDate } from '@/utils/dates';

export interface TimelineItem {
  title: string;
  subtitle?: string;
  date?: string;
  status: 'completed' | 'current' | 'pending' | 'warning' | 'rejected';
}

export const ActivityTimeline: React.FC<{ items: TimelineItem[]; className?: string }> = ({
  items,
  className,
}) => (
  <ol className={cn('relative space-y-4 border-l-2 border-slate-200 pl-5', className)}>
    {items.map((item, idx) => {
      const icon =
        item.status === 'completed' ? (
          <CheckCircle2 className="h-4 w-4 text-status-success" />
        ) : item.status === 'warning' ? (
          <AlertTriangle className="h-4 w-4 text-status-warning" />
        ) : item.status === 'rejected' ? (
          <XCircle className="h-4 w-4 text-status-error" />
        ) : item.status === 'current' ? (
          <Clock className="h-4 w-4 text-brand-blue" />
        ) : (
          <Circle className="h-4 w-4 text-slate-300" />
        );

      return (
        <li key={`${item.title}-${idx}`} className="relative">
          <span className="absolute -left-[29px] top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white ring-2 ring-white">
            {icon}
          </span>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p
              className={cn(
                'text-xs font-semibold',
                item.status === 'pending' ? 'text-brand-muted' : 'text-brand-text',
              )}
            >
              {item.title}
            </p>
            {item.date && (
              <span className="text-[11px] text-brand-muted">
                {item.date.includes('T') || item.date.includes('-') ? formatDate(item.date) : item.date}
              </span>
            )}
          </div>
          {item.subtitle && <p className="mt-0.5 text-[11px] text-brand-muted">{item.subtitle}</p>}
        </li>
      );
    })}
  </ol>
);
