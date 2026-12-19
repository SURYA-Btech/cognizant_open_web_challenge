import React from 'react';
import type { ComparisonRow } from '@/services/public/policyComparisonService';
import type { SamplePolicy } from '@/services/public/types';
import { cn } from '@/utils/cn';
import { Badge } from '@/components/ui/badge';

interface PolicyComparisonTableProps {
  policies: SamplePolicy[];
  rows: ComparisonRow[];
  highlightDifferencesOnly?: boolean;
}

export const PolicyComparisonTable: React.FC<PolicyComparisonTableProps> = ({
  policies,
  rows,
  highlightDifferencesOnly = false,
}) => {
  const visibleRows = highlightDifferencesOnly ? rows.filter((r) => r.hasDifference) : rows;

  return (
    <div className="overflow-x-auto rounded-2xl border border-brand-border bg-white shadow-card">
      <table className="w-full min-w-[640px] border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-brand-border bg-slate-50/90">
            <th className="sticky left-0 z-10 w-52 bg-slate-50/95 px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-brand-muted">
              Comparison Criteria
            </th>
            {policies.map((p) => (
              <th key={p.id} className="px-4 py-3.5 align-top">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <Badge variant="navy">{p.category}</Badge>
                    {p.isPopular && <Badge variant="teal">Popular</Badge>}
                  </div>
                  <p className="text-sm font-extrabold text-brand-navy">{p.name}</p>
                  <p className="text-[11px] font-medium text-brand-muted">{p.insurer}</p>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-brand-border">
          {visibleRows.length === 0 ? (
            <tr>
              <td
                colSpan={policies.length + 1}
                className="px-4 py-8 text-center text-xs text-brand-muted"
              >
                All selected plans match on these criteria. Disable &ldquo;Show differences
                only&rdquo; to inspect every row.
              </td>
            </tr>
          ) : (
            visibleRows.map((row) => (
              <tr
                key={row.key}
                className={cn(
                  'transition-colors hover:bg-slate-50/70',
                  row.hasDifference && 'bg-blue-50/25',
                )}
              >
                <td className="sticky left-0 z-10 bg-inherit px-4 py-3 font-bold text-brand-navy">
                  <div className="flex items-center gap-1.5">
                    <span>{row.label}</span>
                    {row.hasDifference && (
                      <span
                        title="Policies differ on this criteria"
                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand-blue"
                      />
                    )}
                  </div>
                </td>
                {row.values.map((val, idx) => (
                  <td
                    key={`${row.key}-${policies[idx]?.id ?? idx}`}
                    className={cn(
                      'px-4 py-3 leading-relaxed text-brand-text',
                      row.hasDifference && 'font-medium text-brand-navy',
                    )}
                  >
                    {val}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
