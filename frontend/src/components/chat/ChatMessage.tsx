import React from 'react';
import { AlertTriangle, Bot, CheckSquare, Paperclip, Square, User } from 'lucide-react';
import type { ChatConversationMessage, ChecklistPayload, ResponseBlock } from '@/services/public/types';
import { CompactPolicySummaryCard } from '@/components/public/PolicyCard';
import { PremiumBreakdown } from '@/components/public/PremiumBreakdown';
import { AgentActivityTimeline } from './AgentActivityTimeline';
import { cn } from '@/utils/cn';

function renderInlineMarkdown(text: string): React.ReactNode[] {
  // Lightweight safe renderer for **bold** and *italic* without dangerouslySetInnerHTML
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-brand-navy">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{token}</React.Fragment>;
  });
}

const InlineChecklistBlock: React.FC<{ data: ChecklistPayload }> = ({ data }) => {
  const [done, setDone] = React.useState<Set<number>>(new Set());
  const toggle = (idx: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });

  return (
    <div className="rounded-xl border border-brand-border bg-brand-surface p-3.5">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-extrabold text-brand-navy">{data.title}</h4>
        <span className="text-[10px] font-semibold text-brand-teal">
          {done.size}/{data.items.length} checked
        </span>
      </div>
      <ul className="mt-2.5 space-y-1.5">
        {data.items.map((item, idx) => {
          const checked = done.has(idx);
          return (
            <li key={item}>
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="flex w-full items-start gap-2 rounded-lg px-1.5 py-1 text-left text-xs transition-colors hover:bg-white"
              >
                {checked ? (
                  <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                ) : (
                  <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                )}
                <span className={cn(checked ? 'text-slate-500 line-through' : 'text-brand-text')}>
                  {renderInlineMarkdown(item)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {data.note && <p className="mt-2 text-[11px] text-brand-muted">{data.note}</p>}
    </div>
  );
};

const ResponseBlockView: React.FC<{ block: ResponseBlock }> = ({ block }) => {
  switch (block.type) {
    case 'heading':
      return <h3 className="text-sm font-extrabold text-brand-navy sm:text-[15px]">{block.text}</h3>;

    case 'paragraph':
      return (
        <p className="text-xs leading-relaxed text-brand-text sm:text-[13px]">
          {renderInlineMarkdown(block.text)}
        </p>
      );

    case 'bullets':
      return (
        <div className="space-y-1.5">
          {block.title && <h4 className="text-xs font-bold text-brand-navy">{block.title}</h4>}
          <ul className="space-y-1.5 pl-4 text-xs leading-relaxed text-brand-text sm:text-[13px] list-disc marker:text-brand-blue">
            {block.items.map((item) => (
              <li key={item}>{renderInlineMarkdown(item)}</li>
            ))}
          </ul>
        </div>
      );

    case 'steps':
      return (
        <div className="space-y-2">
          {block.title && <h4 className="text-xs font-bold text-brand-navy">{block.title}</h4>}
          <ol className="space-y-2">
            {block.items.map((step, idx) => (
              <li
                key={step.title}
                className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-brand-surface p-3"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-blue text-[10px] font-bold text-white">
                  {idx + 1}
                </span>
                <div>
                  <p className="text-xs font-bold text-brand-navy">{step.title}</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-brand-muted">
                    {renderInlineMarkdown(step.description)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      );

    case 'policy_cards':
      return (
        <div className="space-y-2">
          {block.title && <h4 className="text-xs font-bold text-brand-navy">{block.title}</h4>}
          <div className="grid gap-3 md:grid-cols-2">
            {block.cards.map((card) => (
              <CompactPolicySummaryCard key={card.id} card={card} />
            ))}
          </div>
        </div>
      );

    case 'premium_breakdown':
      return <PremiumBreakdown data={block.data} compact />;

    case 'comparison_table':
      return (
        <div className="space-y-2">
          {block.title && <h4 className="text-xs font-bold text-brand-navy">{block.title}</h4>}
          <div className="overflow-x-auto rounded-xl border border-brand-border bg-white">
            <table className="w-full min-w-[460px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-brand-border bg-slate-50">
                  {block.table.headers.map((header) => (
                    <th
                      key={header}
                      className="px-3 py-2.5 text-[11px] font-bold text-brand-navy whitespace-nowrap"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {block.table.rows.map((row) => (
                  <tr key={row.feature} className={cn(row.highlight && 'bg-blue-50/40')}>
                    <td className="px-3 py-2 font-bold text-brand-navy whitespace-nowrap">
                      {row.feature}
                    </td>
                    {row.values.map((val, idx) => (
                      <td key={`${row.feature}-${idx}`} className="px-3 py-2 text-brand-text">
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );

    case 'checklist':
      return <InlineChecklistBlock data={block.data} />;

    case 'warning':
      return (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-xs text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">{block.title}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-amber-900">
              {renderInlineMarkdown(block.text)}
            </p>
          </div>
        </div>
      );

    default:
      return null;
  }
};

function formatMessageTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

interface ChatMessageProps {
  message: ChatConversationMessage;
  onFollowUp?: (prompt: string) => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, onFollowUp }) => {
  if (message.sender === 'user') {
    return (
      <div className="flex justify-end gap-3 animate-fade-in">
        <div className="max-w-[85%] space-y-1 sm:max-w-[75%]">
          <div className="rounded-2xl rounded-tr-sm bg-brand-navy px-4 py-3 text-xs leading-relaxed text-white shadow-sm sm:text-[13px]">
            <p className="whitespace-pre-wrap">{message.text}</p>
            {message.attachmentName && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2.5 py-1 text-[11px] font-medium text-teal-200">
                <Paperclip className="h-3 w-3" />
                {message.attachmentName}
              </div>
            )}
          </div>
          <p className="text-right text-[10px] text-brand-muted">
            {formatMessageTime(message.timestamp)}
          </p>
        </div>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-brand-navy">
          <User className="h-4 w-4" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 animate-fade-in">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ai-gradient-blue-teal text-white shadow-sm">
        <Bot className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1 space-y-2 max-w-3xl">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-brand-navy">
            {message.agentName ?? 'MediSure AI'}
          </span>
          {message.isSimulated && (
            <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-brand-teal border border-teal-200/70">
              Demo Multi-Agent Response
            </span>
          )}
          <span className="text-[10px] text-brand-muted">
            {formatMessageTime(message.timestamp)}
          </span>
        </div>

        <div className="rounded-2xl rounded-tl-sm border border-brand-border bg-white p-4 shadow-sm sm:p-5">
          <div className="space-y-4">
            {message.blocks && message.blocks.length > 0 ? (
              message.blocks.map((block, idx) => (
                <ResponseBlockView key={`${message.id}-blk-${idx}`} block={block} />
              ))
            ) : (
              <p className="text-xs leading-relaxed text-brand-text sm:text-[13px]">
                {renderInlineMarkdown(message.text)}
              </p>
            )}
          </div>

          {message.trace && message.trace.length > 0 && (
            <AgentActivityTimeline trace={message.trace} />
          )}
        </div>

        {message.followUpSuggestions && message.followUpSuggestions.length > 0 && onFollowUp && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {message.followUpSuggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onFollowUp(suggestion)}
                className="rounded-full border border-blue-200/80 bg-white px-3 py-1.5 text-[11px] font-semibold text-brand-blue transition-colors hover:bg-blue-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
