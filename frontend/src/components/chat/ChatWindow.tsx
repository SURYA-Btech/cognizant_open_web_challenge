import React from 'react';
import {
  ArrowDown,
  BookOpen,
  Calculator,
  ClipboardCheck,
  FileSearch,
  GitCompare,
  ShieldPlus,
  Sparkles,
} from 'lucide-react';
import type { ChatConversationMessage } from '@/services/public/types';
import { ChatMessage } from './ChatMessage';
import { AgentStatus } from './AgentStatus';
import { SuggestedPrompt } from './SuggestedPrompt';
import { ErrorState } from '@/components/shared/FeedbackStates';

const WELCOME_SUGGESTIONS = [
  {
    icon: ShieldPlus,
    category: 'New Insurance',
    title: 'Explore health insurance plans',
    prompt: 'I want to explore health insurance plans.',
  },
  {
    icon: Calculator,
    category: 'Premium Estimate',
    title: 'Calculate my insurance premium',
    prompt: 'Calculate my insurance premium.',
  },
  {
    icon: GitCompare,
    category: 'Side-by-Side',
    title: 'Compare different policies',
    prompt: 'Compare different health insurance policies.',
  },
  {
    icon: FileSearch,
    category: 'Existing Policy',
    title: 'Explain my existing policy',
    prompt: 'Explain my existing insurance policy.',
  },
  {
    icon: BookOpen,
    category: 'Coverage Clarity',
    title: 'Understand my insurance coverage',
    prompt: 'Help me understand my insurance coverage.',
  },
  {
    icon: ClipboardCheck,
    category: 'Claims Support',
    title: 'Guide me through a claim',
    prompt: 'Guide me through a health insurance claim.',
  },
];

interface ChatWindowProps {
  messages: ChatConversationMessage[];
  isLoading: boolean;
  pendingQuery: string;
  error: string | null;
  onRetry?: () => void;
  onSelectSuggestion: (prompt: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  messages,
  isLoading,
  pendingQuery,
  error,
  onRetry,
  onSelectSuggestion,
}) => {
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const bottomRef = React.useRef<HTMLDivElement>(null);
  const [showScrollDown, setShowScrollDown] = React.useState(false);

  const scrollToLatest = (behavior: ScrollBehavior = 'smooth') => {
    bottomRef.current?.scrollIntoView({ behavior, block: 'end' });
  };

  React.useEffect(() => {
    scrollToLatest('smooth');
  }, [messages.length, isLoading]);

  const handleScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 140);
  };

  return (
    <div className="relative flex-1 overflow-hidden bg-brand-surface">
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto px-4 py-6 sm:px-6"
      >
        {messages.length === 0 && !isLoading ? (
          <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center py-6">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl ai-gradient-blue-teal text-white shadow-glow">
              <Sparkles className="h-7 w-7" />
            </div>
            <h1 className="mt-5 text-center text-2xl font-extrabold tracking-tight text-brand-navy sm:text-3xl">
              Hello! Welcome to MediSure AI.
            </h1>
            <p className="mt-2 max-w-xl text-center text-sm leading-relaxed text-brand-muted">
              Your intelligent companion for everything related to health insurance. What would you
              like help with today?
            </p>

            <div className="mt-8 grid w-full gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {WELCOME_SUGGESTIONS.map((item) => (
                <SuggestedPrompt
                  key={item.title}
                  icon={item.icon}
                  category={item.category}
                  title={item.title}
                  prompt={item.prompt}
                  onSelect={onSelectSuggestion}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-3xl space-y-6 pb-4">
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} onFollowUp={onSelectSuggestion} />
            ))}

            {isLoading && <AgentStatus query={pendingQuery} />}

            {error && (
              <ErrorState
                title="Unable to complete response"
                message={error}
                onRetry={onRetry}
              />
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Scroll-to-latest button */}
      {showScrollDown && messages.length > 0 && (
        <button
          type="button"
          onClick={() => scrollToLatest('smooth')}
          aria-label="Scroll to latest message"
          className="absolute bottom-4 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-white text-brand-navy shadow-card-hover transition-transform hover:scale-105 hover:bg-slate-50"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
