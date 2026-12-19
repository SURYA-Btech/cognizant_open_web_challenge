import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/utils/cn';

interface SuggestedPromptProps {
  icon: LucideIcon;
  title: string;
  prompt: string;
  category?: string;
  onSelect: (prompt: string) => void;
  className?: string;
}

export const SuggestedPrompt: React.FC<SuggestedPromptProps> = ({
  icon: Icon,
  title,
  prompt,
  category,
  onSelect,
  className,
}) => (
  <button
    type="button"
    onClick={() => onSelect(prompt)}
    className={cn(
      'group flex h-full flex-col items-start rounded-2xl border border-brand-border bg-white p-4 text-left shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-blue/50 hover:shadow-card-hover',
      className,
    )}
  >
    <div className="flex w-full items-center justify-between gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-brand-blue transition-colors group-hover:bg-brand-blue group-hover:text-white">
        <Icon className="h-4 w-4" />
      </div>
      <ArrowUpRight className="h-4 w-4 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-blue" />
    </div>
    {category && (
      <span className="mt-3 text-[10px] font-bold uppercase tracking-wider text-brand-teal">
        {category}
      </span>
    )}
    <p className="mt-1 text-xs font-bold leading-snug text-brand-navy">{title}</p>
    <p className="mt-1 text-[11px] leading-relaxed text-brand-muted line-clamp-2">{prompt}</p>
  </button>
);
