import React from 'react';
import { FolderOpen } from 'lucide-react';

export const EmptyState: React.FC<{
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-6 py-10 text-center">
    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
      <FolderOpen className="h-6 w-6" />
    </div>
    <h4 className="mt-3 text-sm font-bold text-brand-text">{title}</h4>
    {description && <p className="mt-1 max-w-sm text-xs text-brand-muted">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const LoadingSkeleton: React.FC<{ rows?: number }> = ({ rows = 4 }) => (
  <div className="space-y-3 animate-pulse">
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-28 rounded-xl border border-slate-200 bg-slate-100" />
      ))}
    </div>
    <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-9 rounded-lg bg-slate-100" />
      ))}
    </div>
  </div>
);

export const ErrorBanner: React.FC<{
  message: string;
  onRetry?: () => void;
}> = ({ message, onRetry }) => (
  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
    <span>{message}</span>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-white px-3 py-1 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-100"
      >
        Retry
      </button>
    )}
  </div>
);
