import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from 'lucide-react';
import { cn } from '@/utils/cn';

type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}

interface ToastContextValue {
  toast: (options: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (options: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { ...options, id }]);
      setTimeout(() => dismiss(id), 4200);
    },
    [dismiss],
  );

  const iconMap = {
    success: <CheckCircle2 className="h-5 w-5 text-status-success" />,
    error: <AlertCircle className="h-5 w-5 text-status-error" />,
    warning: <TriangleAlert className="h-5 w-5 text-status-warning" />,
    info: <Info className="h-5 w-5 text-brand-blue" />,
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-[80] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-3.5 shadow-dropdown animate-fade-in',
              t.variant === 'error' && 'border-red-200',
              t.variant === 'warning' && 'border-amber-200',
              t.variant === 'success' && 'border-emerald-200',
              t.variant === 'info' && 'border-blue-200',
            )}
          >
            <span className="mt-0.5 shrink-0">{iconMap[t.variant]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-brand-text">{t.title}</p>
              {t.description && <p className="mt-0.5 text-xs text-brand-muted">{t.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="rounded-md p-1 text-brand-muted hover:bg-slate-100 hover:text-brand-text"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
