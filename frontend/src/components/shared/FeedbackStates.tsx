import React from 'react';
import { AlertTriangle, Inbox, Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

export const LoadingIndicator: React.FC<{
  label?: string;
  compact?: boolean;
  className?: string;
}> = ({ label = 'Loading...', compact = false, className }) => (
  <div
    className={cn(
      'flex items-center justify-center gap-2.5 text-brand-muted',
      compact ? 'py-3 text-xs' : 'flex-col py-12 text-sm',
      className,
    )}
    role="status"
  >
    <Loader2 className={cn('animate-spin text-brand-blue', compact ? 'h-4 w-4' : 'h-6 w-6')} />
    <span className="font-medium">{label}</span>
  </div>
);

export const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}> = ({ title = 'Something went wrong', message, onRetry, className }) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/60 px-6 py-8 text-center',
      className,
    )}
    role="alert"
  >
    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-100 text-red-600">
      <AlertTriangle className="h-5 w-5" />
    </div>
    <h4 className="mt-3 text-sm font-bold text-red-900">{title}</h4>
    <p className="mt-1 max-w-md text-xs text-red-700">{message}</p>
    {onRetry && (
      <Button variant="outline" size="sm" onClick={onRetry} className="mt-4 border-red-200 text-red-700 hover:bg-red-100">
        <RefreshCw className="h-3.5 w-3.5" />
        Try Again
      </Button>
    )}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, description, icon, action, className }) => (
  <div
    className={cn(
      'flex flex-col items-center justify-center rounded-2xl border border-dashed border-brand-border bg-white px-6 py-12 text-center',
      className,
    )}
  >
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
      {icon ?? <Inbox className="h-6 w-6" />}
    </div>
    <h4 className="mt-3.5 text-sm font-bold text-brand-navy">{title}</h4>
    {description && <p className="mt-1 max-w-sm text-xs leading-relaxed text-brand-muted">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);
