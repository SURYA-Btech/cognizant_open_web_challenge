import React from 'react';
import { CheckSquare, Square, RotateCcw } from 'lucide-react';
import type { ClaimChecklistItem } from '@/services/public/claimsGuidanceService';
import { cn } from '@/utils/cn';

interface ClaimsChecklistProps {
  title: string;
  items: ClaimChecklistItem[];
  note?: string;
}

export const ClaimsChecklist: React.FC<ClaimsChecklistProps> = ({ title, items, note }) => {
  const [checkedIds, setCheckedIds] = React.useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const progress = items.length > 0 ? Math.round((checkedIds.size / items.length) * 100) : 0;

  return (
    <div className="rounded-2xl border border-brand-border bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-brand-navy">{title}</h3>
          <p className="text-[11px] text-brand-muted">
            {checkedIds.size} of {items.length} documents ready ({progress}%)
          </p>
        </div>
        {checkedIds.size > 0 && (
          <button
            type="button"
            onClick={() => setCheckedIds(new Set())}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-brand-muted hover:bg-slate-100 hover:text-brand-navy"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-blue to-brand-teal transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <ul className="mt-4 space-y-2">
        {items.map((item) => {
          const checked = checkedIds.has(item.id);
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => toggle(item.id)}
                className={cn(
                  'flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all',
                  checked
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-brand-border bg-brand-surface hover:border-blue-200 hover:bg-white',
                )}
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        'text-xs font-bold',
                        checked ? 'text-emerald-900 line-through' : 'text-brand-navy',
                      )}
                    >
                      {item.label}
                    </span>
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider',
                        item.required
                          ? 'bg-blue-50 text-brand-blue'
                          : 'bg-slate-100 text-brand-muted',
                      )}
                    >
                      {item.required ? 'Required' : 'Optional'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-brand-muted">{item.hint}</p>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {note && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 px-3 py-2 text-[11px] text-amber-900">
          {note}
        </p>
      )}
    </div>
  );
};
