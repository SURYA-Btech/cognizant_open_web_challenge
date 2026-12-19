import React from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Calculator,
  Check,
  ClipboardCheck,
  Edit3,
  GitCompare,
  MessageSquare,
  PanelLeftClose,
  Plus,
  Settings,
  ShieldPlus,
  Trash2,
  X,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import type { ChatConversation } from '@/services/public/types';
import { cn } from '@/utils/cn';

interface ChatSidebarProps {
  conversations: ChatConversation[];
  activeId: string | null;
  onNewChat: () => void;
  onSelectChat: (id: string) => void;
  onRenameChat: (id: string, title: string) => void;
  onDeleteChat: (id: string) => void;
  onClearAll: () => void;
  onQuickServicePrompt: (prompt: string) => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onCloseMobile?: () => void;
}

const QUICK_SERVICES = [
  {
    icon: ShieldPlus,
    label: 'Insurance Assistance',
    prompt: 'I want to explore health insurance plans for my family.',
  },
  {
    icon: Calculator,
    label: 'Premium Calculator',
    prompt: 'Calculate my estimated health insurance premium for a family of 4 with 10 lakh cover.',
  },
  {
    icon: GitCompare,
    label: 'Policy Comparison',
    prompt: 'Compare Family Shield Plus vs Prime Restore Max.',
  },
  {
    icon: BookOpen,
    label: 'Policy Explanation',
    prompt: 'Explain my existing insurance policy details and waiting periods.',
  },
  {
    icon: ClipboardCheck,
    label: 'Claims Assistance',
    prompt: 'Guide me through cashless and reimbursement health insurance claims.',
  },
];

function formatRelativeDate(iso: string): string {
  try {
    const date = new Date(iso);
    const diffMins = Math.floor((Date.now() - date.getTime()) / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  conversations,
  activeId,
  onNewChat,
  onSelectChat,
  onRenameChat,
  onDeleteChat,
  onClearAll,
  onQuickServicePrompt,
  collapsed = false,
  onToggleCollapse,
  onCloseMobile,
}) => {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draftTitle, setDraftTitle] = React.useState('');

  const startRename = (conv: ChatConversation) => {
    setEditingId(conv.id);
    setDraftTitle(conv.title);
  };

  const commitRename = (id: string) => {
    const trimmed = draftTitle.trim();
    if (trimmed) onRenameChat(id, trimmed);
    setEditingId(null);
  };

  if (collapsed) {
    return null;
  }

  return (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-brand-border bg-white">
      {/* Top logo & collapse */}
      <div className="flex h-16 items-center justify-between border-b border-brand-border px-4">
        <Link to="/" onClick={onCloseMobile}>
          <Logo />
        </Link>
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="hidden rounded-lg p-1.5 text-brand-muted hover:bg-slate-100 hover:text-brand-navy lg:inline-flex"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-brand-muted hover:bg-slate-100 hover:text-brand-navy lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* New conversation button */}
      <div className="p-3">
        <Button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile?.();
          }}
          className="ai-gradient-blue-teal w-full border-0 text-white shadow-sm hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          New Conversation
        </Button>
      </div>

      {/* Scrollable middle section */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-5">
        {/* Recent conversations */}
        <div>
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
            Recent Conversations ({conversations.length})
          </p>
          {conversations.length === 0 ? (
            <p className="mt-2 px-2 text-xs text-brand-muted">
              No saved chats yet. Start a conversation!
            </p>
          ) : (
            <ul className="mt-2 space-y-1">
              {conversations.map((conv) => {
                const active = conv.id === activeId;
                const isEditing = editingId === conv.id;
                return (
                  <li key={conv.id}>
                    <div
                      className={cn(
                        'group flex items-center gap-2 rounded-xl px-2.5 py-2 transition-colors',
                        active
                          ? 'bg-blue-50 text-brand-blue'
                          : 'text-brand-navy hover:bg-slate-50',
                      )}
                    >
                      <MessageSquare className="h-3.5 w-3.5 shrink-0 opacity-70" />
                      {isEditing ? (
                        <div className="flex flex-1 items-center gap-1">
                          <input
                            autoFocus
                            value={draftTitle}
                            onChange={(e) => setDraftTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename(conv.id);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            className="w-full rounded border border-brand-blue bg-white px-1.5 py-0.5 text-xs text-brand-navy focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => commitRename(conv.id)}
                            aria-label="Save title"
                            className="rounded p-0.5 text-emerald-600 hover:bg-emerald-50"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectChat(conv.id);
                              onCloseMobile?.();
                            }}
                            className="min-w-0 flex-1 text-left"
                          >
                            <p className="truncate text-xs font-semibold">{conv.title}</p>
                            <p className="text-[10px] text-brand-muted">
                              {formatRelativeDate(conv.updatedAt)}
                            </p>
                          </button>
                          <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                            <button
                              type="button"
                              onClick={() => startRename(conv)}
                              title="Rename"
                              aria-label="Rename conversation"
                              className="rounded p-1 text-brand-muted hover:bg-white hover:text-brand-navy"
                            >
                              <Edit3 className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteChat(conv.id)}
                              title="Delete"
                              aria-label="Delete conversation"
                              className="rounded p-1 text-brand-muted hover:bg-white hover:text-red-600"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Quick service launchers */}
        <div>
          <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
            Insurance Services
          </p>
          <ul className="mt-2 space-y-1">
            {QUICK_SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <li key={svc.label}>
                  <button
                    type="button"
                    onClick={() => {
                      onQuickServicePrompt(svc.prompt);
                      onCloseMobile?.();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-brand-navy transition-colors hover:bg-slate-50 hover:text-brand-blue"
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-brand-teal" />
                    <span>{svc.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Bottom footer actions */}
      <div className="border-t border-brand-border p-3 space-y-1">
        <Link
          to="/settings/llm"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold text-brand-navy transition-colors hover:bg-slate-50"
        >
          <Settings className="h-3.5 w-3.5 text-brand-muted" />
          Settings (Optional BYOK)
        </Link>
        <button
          type="button"
          onClick={onClearAll}
          disabled={conversations.length === 0}
          className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Conversations
        </button>
      </div>
    </aside>
  );
};
