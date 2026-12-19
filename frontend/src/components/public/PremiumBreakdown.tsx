import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { PremiumBreakdownPayload } from '@/services/public/types';
import type { PremiumEstimatorResult } from '@/services/public/premiumEstimatorService';
import { formatINR } from '@/utils/currency';
import { cn } from '@/utils/cn';

interface PremiumBreakdownProps {
  data: PremiumBreakdownPayload | PremiumEstimatorResult;
  showChart?: boolean;
  compact?: boolean;
}

export const PremiumBreakdown: React.FC<PremiumBreakdownProps> = ({
  data,
  showChart = false,
  compact = false,
}) => {
  const chartData = 'chartData' in data ? data.chartData : [];

  return (
    <div
      className={cn(
        'rounded-2xl border border-brand-border bg-white shadow-card',
        compact ? 'p-4' : 'p-6',
      )}
    >
      {/* Top total summary */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-border pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
            Estimated Premium Breakdown
          </p>
          <h3 className={cn('mt-0.5 font-extrabold text-brand-navy', compact ? 'text-base' : 'text-lg')}>
            {data.planName}
          </h3>
          <p className="mt-1 text-xs text-brand-muted">
            {data.membersLabel} • {formatINR(data.coverageAmount, true)} Cover •{' '}
            {data.durationYears} yr{data.durationYears > 1 ? 's' : ''}
          </p>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-brand-navy to-brand-blue px-4 py-3 text-right text-white shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-100">
            Total Estimated
          </p>
          <p className={cn('font-extrabold tracking-tight', compact ? 'text-xl' : 'text-2xl')}>
            {formatINR(data.totalEstimated)}
          </p>
          {data.durationYears > 1 && (
            <p className="text-[10px] text-teal-200">
              ~{formatINR(Math.round(data.totalEstimated / data.durationYears))} / year
            </p>
          )}
        </div>
      </div>

      {/* Optional Recharts breakdown */}
      {showChart && chartData.length > 0 && (
        <div className="mt-5 grid items-center gap-4 rounded-2xl border border-slate-100 bg-brand-surface p-4 sm:grid-cols-2">
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="amount"
                  nameKey="name"
                  innerRadius={44}
                  outerRadius={70}
                  paddingAngle={3}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatINR(value)}
                  contentStyle={{
                    borderRadius: '0.75rem',
                    border: '1px solid #e5e7eb',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            <p className="text-xs font-bold text-brand-navy">Cost Composition</p>
            {chartData.map((entry) => (
              <div key={entry.name} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-brand-muted">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: entry.fill }}
                  />
                  {entry.name}
                </span>
                <span className="font-bold text-brand-navy">{formatINR(entry.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Line items */}
      <div className="mt-4 divide-y divide-slate-100 text-xs">
        {data.items.map((item) => (
          <div key={item.label} className="flex items-center justify-between gap-3 py-2">
            <span
              className={cn(
                item.kind === 'discount'
                  ? 'font-medium text-emerald-700'
                  : item.kind === 'tax'
                    ? 'text-brand-muted'
                    : 'text-brand-text',
              )}
            >
              {item.label}
            </span>
            <span
              className={cn(
                'font-semibold tabular-nums',
                item.kind === 'discount' ? 'text-emerald-700' : 'text-brand-navy',
              )}
            >
              {item.amount < 0 ? `-${formatINR(Math.abs(item.amount))}` : formatINR(item.amount)}
            </span>
          </div>
        ))}
        <div className="flex items-center justify-between pt-3 text-sm font-extrabold text-brand-navy">
          <span>Final Estimated Payable</span>
          <span>{formatINR(data.totalEstimated)}</span>
        </div>
      </div>

      {/* Pricing factors */}
      {data.factors.length > 0 && (
        <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-brand-blue">
            <Info className="h-3.5 w-3.5" />
            Factors Affecting This Estimate
          </p>
          <ul className="mt-2 space-y-1 text-xs text-brand-navy">
            {data.factors.map((f) => (
              <li key={f} className="flex items-start gap-1.5">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-teal" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-900">
        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
        <span>{data.disclaimer}</span>
      </div>
    </div>
  );
};
