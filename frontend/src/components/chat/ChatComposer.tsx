import React from 'react';
import { FileText, Paperclip, Send, X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface ChatComposerProps {
  onSend: (message: string, attachmentName?: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  onSend,
  disabled = false,
  placeholder = 'Ask anything about health insurance...',
}) => {
  const [text, setText] = React.useState('');
  const [attachmentName, setAttachmentName] = React.useState<string | undefined>();
  const fileRef = React.useRef<HTMLInputElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  };

  React.useEffect(() => {
    adjustHeight();
  }, [text]);

  const submit = () => {
    const trimmed = text.trim();
    if (!trimmed && !attachmentName) return;
    if (disabled) return;
    onSend(
      trimmed || `Please analyze my attached policy document (${attachmentName}).`,
      attachmentName,
    );
    setText('');
    setAttachmentName(undefined);
    if (fileRef.current) fileRef.current.value = '';
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const canSend = !disabled && (text.trim().length > 0 || Boolean(attachmentName));

  return (
    <div className="border-t border-brand-border bg-white px-3 py-3 sm:px-6 sm:py-4">
      <div className="mx-auto max-w-3xl">
        {attachmentName && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs text-teal-900">
            <FileText className="h-3.5 w-3.5 text-brand-teal" />
            <span className="max-w-[240px] truncate font-medium">{attachmentName}</span>
            <span className="text-[10px] text-teal-700">(Demo metadata only)</span>
            <button
              type="button"
              onClick={() => {
                setAttachmentName(undefined);
                if (fileRef.current) fileRef.current.value = '';
              }}
              aria-label="Remove attachment"
              className="rounded p-0.5 hover:bg-teal-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-white p-2 shadow-sm transition-all focus-within:border-brand-blue focus-within:ring-2 focus-within:ring-brand-blue/15">
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setAttachmentName(file.name);
            }}
            aria-label="Attach policy document"
          />

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={disabled}
            title="Attach policy document (Demo)"
            aria-label="Attach policy document"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-brand-muted transition-colors hover:bg-slate-100 hover:text-brand-navy disabled:opacity-50"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          <textarea
            ref={textareaRef}
            rows={1}
            value={text}
            disabled={disabled}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            aria-label="Chat message input"
            className="max-h-[148px] min-h-[36px] flex-1 resize-none bg-transparent py-2 text-sm text-brand-navy placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
          />

          {text.length > 0 && (
            <button
              type="button"
              onClick={() => setText('')}
              title="Clear input"
              aria-label="Clear input"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-navy"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={submit}
            disabled={!canSend}
            aria-label="Send message"
            className={cn(
              'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all',
              canSend
                ? 'ai-gradient-blue-teal text-white shadow-sm hover:opacity-95'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed',
            )}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-2 text-center text-[10px] text-brand-muted">
          Enter to send • Shift+Enter for new line • Demonstration mode uses sample insurance data
          (no login required).
        </p>
      </div>
    </div>
  );
};
