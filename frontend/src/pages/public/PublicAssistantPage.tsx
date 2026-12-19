import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Home, Menu, PanelLeftOpen, Plus, Settings, ShieldCheck } from 'lucide-react';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { ChatComposer } from '@/components/chat/ChatComposer';
import { chatService } from '@/services/public/chatService';
import { llmConfigService } from '@/services/public/llmConfigService';
import type { ChatConversation, ChatConversationMessage } from '@/services/public/types';
import { API_CONFIG } from '@/utils/constants';

const STORAGE_KEY = 'medisure_public_conversations_v1';

function loadConversations(): ChatConversation[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChatConversation[]) : [];
  } catch {
    return [];
  }
}

function saveConversations(items: ChatConversation[]): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, 30)));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function createTitleFromMessage(message: string): string {
  const clean = message.trim().replace(/\s+/g, ' ');
  return clean.length > 38 ? `${clean.slice(0, 38)}…` : clean || 'New Conversation';
}

export const PublicAssistantPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [conversations, setConversations] = React.useState<ChatConversation[]>(() =>
    loadConversations(),
  );
  const [activeId, setActiveId] = React.useState<string | null>(() => {
    const loaded = loadConversations();
    return loaded[0]?.id ?? null;
  });
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [pendingQuery, setPendingQuery] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [lastFailedPayload, setLastFailedPayload] = React.useState<{
    message: string;
    attachmentName?: string;
  } | null>(null);

  const initialPromptHandledRef = React.useRef<string | null>(null);
  const llmConfig = React.useMemo(() => llmConfigService.getConfig(), []);

  React.useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  const activeConversation = React.useMemo(
    () => conversations.find((c) => c.id === activeId) ?? null,
    [conversations, activeId],
  );

  const handleNewChat = React.useCallback(() => {
    setActiveId(null);
    setError(null);
    setLastFailedPayload(null);
  }, []);

  const handleSend = React.useCallback(
    async (rawMessage: string, attachmentName?: string, forceNewConversation = false) => {
      const text = rawMessage.trim();
      if (!text) return;

      setError(null);
      setLastFailedPayload(null);
      setPendingQuery(text);
      setIsLoading(true);

      const now = new Date().toISOString();
      const targetId =
        !forceNewConversation && activeId ? activeId : `conv-${Date.now()}`;

      const userMessage: ChatConversationMessage = {
        id: `msg-u-${Date.now()}`,
        sender: 'user',
        text,
        attachmentName,
        timestamp: now,
      };

      setConversations((prev) => {
        const exists = prev.find((c) => c.id === targetId);
        if (exists) {
          return prev
            .map((c) =>
              c.id === targetId
                ? { ...c, updatedAt: now, messages: [...c.messages, userMessage] }
                : c,
            )
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        }
        const created: ChatConversation = {
          id: targetId,
          title: createTitleFromMessage(text),
          createdAt: now,
          updatedAt: now,
          messages: [userMessage],
        };
        return [created, ...prev];
      });
      setActiveId(targetId);

      try {
        const response = await chatService.sendMessage({
          conversationId: targetId,
          message: text,
          attachmentName,
        });

        const assistantMessage: ChatConversationMessage = {
          id: `msg-a-${Date.now()}`,
          sender: 'assistant',
          text: response.summaryText,
          timestamp: response.timestamp,
          agentId: response.primaryAgentId,
          agentName: response.primaryAgentName,
          blocks: response.blocks,
          trace: response.trace,
          followUpSuggestions: response.followUpSuggestions,
          isSimulated: response.isSimulated,
        };

        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetId
              ? {
                  ...c,
                  updatedAt: response.timestamp,
                  messages: [...c.messages, assistantMessage],
                }
              : c,
          ),
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach MediSure AI right now. Please try again.';
        setError(message);
        setLastFailedPayload({ message: text, attachmentName });
      } finally {
        setIsLoading(false);
        setPendingQuery('');
      }
    },
    [activeId],
  );

  // Auto-trigger prompt passed via ?prompt=... from landing page or service pages
  React.useEffect(() => {
    const promptParam = searchParams.get('prompt');
    if (promptParam && initialPromptHandledRef.current !== promptParam) {
      initialPromptHandledRef.current = promptParam;
      const next = new URLSearchParams(searchParams);
      next.delete('prompt');
      setSearchParams(next, { replace: true });
      void handleSend(promptParam, undefined, true);
    }
  }, [searchParams, setSearchParams, handleSend]);

  const handleRenameChat = (id: string, title: string) => {
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
  };

  const handleDeleteChat = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleClearAll = () => {
    setConversations([]);
    setActiveId(null);
    setError(null);
    setLastFailedPayload(null);
    sessionStorage.removeItem(STORAGE_KEY);
  };

  const handleRetry = () => {
    if (lastFailedPayload) {
      void handleSend(lastFailedPayload.message, lastFailedPayload.attachmentName);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-brand-surface">
      {/* Desktop Sidebar */}
      <div className="hidden h-full lg:flex">
        <ChatSidebar
          conversations={conversations}
          activeId={activeId}
          onNewChat={handleNewChat}
          onSelectChat={(id) => {
            setActiveId(id);
            setError(null);
          }}
          onRenameChat={handleRenameChat}
          onDeleteChat={handleDeleteChat}
          onClearAll={handleClearAll}
          onQuickServicePrompt={(prompt) => void handleSend(prompt, undefined, true)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(true)}
        />
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-brand-navy-dark/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full shadow-dropdown">
            <ChatSidebar
              conversations={conversations}
              activeId={activeId}
              onNewChat={handleNewChat}
              onSelectChat={(id) => {
                setActiveId(id);
                setError(null);
              }}
              onRenameChat={handleRenameChat}
              onDeleteChat={handleDeleteChat}
              onClearAll={handleClearAll}
              onQuickServicePrompt={(prompt) => void handleSend(prompt, undefined, true)}
              onCloseMobile={() => setMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Chat Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Chat Top Header */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-brand-border bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open conversations menu"
              className="rounded-lg p-2 text-brand-navy hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            {sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(false)}
                title="Expand sidebar"
                aria-label="Expand sidebar"
                className="hidden rounded-lg p-2 text-brand-navy hover:bg-slate-100 lg:inline-flex"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}

            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-brand-navy">
                {activeConversation ? activeConversation.title : 'MediSure AI Assistant'}
              </p>
              <p className="flex items-center gap-1.5 text-[11px] text-brand-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-teal" />
                {API_CONFIG.useMocks
                  ? 'Multi-Agent Demo Mode'
                  : 'Connected to Live Backend'}
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">
                  {llmConfig.mode === 'byok'
                    ? `BYOK (${llmConfig.provider})`
                    : 'Platform Default Model'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNewChat}
              title="New conversation"
              aria-label="New conversation"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-brand-border bg-white px-2.5 text-xs font-semibold text-brand-navy hover:bg-slate-50 sm:hidden"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>

            <Link
              to="/settings/llm"
              title="Optional LLM Settings"
              className="hidden items-center gap-1.5 rounded-lg border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold text-brand-navy transition-colors hover:bg-slate-50 sm:inline-flex"
            >
              <Settings className="h-3.5 w-3.5 text-brand-muted" />
              AI Settings
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-surface px-3 py-1.5 text-xs font-semibold text-brand-navy transition-colors hover:bg-slate-100"
            >
              <Home className="h-3.5 w-3.5 text-brand-blue" />
              <span className="hidden sm:inline">Home</span>
            </Link>
          </div>
        </header>

        {/* Subtle public status ribbon */}
        <div className="flex items-center justify-center gap-2 border-b border-blue-100/80 bg-blue-50/60 px-4 py-1.5 text-[11px] font-medium text-brand-navy">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-teal" />
          <span className="truncate">
            Public AI Assistant — No login required. Responses stay in your browser session.
          </span>
        </div>

        {/* Scrollable Chat Window */}
        <ChatWindow
          messages={activeConversation?.messages ?? []}
          isLoading={isLoading}
          pendingQuery={pendingQuery}
          error={error}
          onRetry={handleRetry}
          onSelectSuggestion={(prompt) => void handleSend(prompt)}
        />

        {/* Composer */}
        <ChatComposer
          onSend={(msg, attachment) => void handleSend(msg, attachment)}
          disabled={isLoading}
        />
      </div>
    </div>
  );
};
