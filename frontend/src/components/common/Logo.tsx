import React from 'react';
import { cn } from '@/utils/cn';

export const Logo: React.FC<{
  compact?: boolean;
  dark?: boolean;
  className?: string;
}> = ({ compact = false, dark = false, className }) => (
  <div className={cn('flex items-center gap-2.5 select-none', className)}>
    <img src="/logo.svg" alt="MediSure AI" className="h-9 w-9 shrink-0 rounded-lg" />
    {!compact && (
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            'text-[17px] font-extrabold tracking-tight',
            dark ? 'text-white' : 'text-brand-navy',
          )}
        >
          MediSure <span className={dark ? 'text-teal-300' : 'text-brand-teal'}>AI</span>
        </span>
        <span
          className={cn(
            'mt-0.5 text-[10px] font-medium tracking-wide',
            dark ? 'text-blue-200' : 'text-brand-muted',
          )}
        >
          Health Intelligence
        </span>
      </div>
    )}
  </div>
);
