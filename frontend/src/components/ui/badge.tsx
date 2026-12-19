import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-5 whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-slate-100 text-slate-700',
        navy: 'bg-brand-navy/10 text-brand-navy',
        blue: 'bg-blue-50 text-blue-700 border border-blue-200/70',
        teal: 'bg-teal-50 text-teal-700 border border-teal-200/70',
        success: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
        warning: 'bg-amber-50 text-amber-800 border border-amber-200/70',
        error: 'bg-red-50 text-red-700 border border-red-200/70',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export const Badge: React.FC<BadgeProps> = ({ className, variant, ...props }) => (
  <span className={cn(badgeVariants({ variant }), className)} {...props} />
);
