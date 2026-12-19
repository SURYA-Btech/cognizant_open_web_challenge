import React, { useRef } from 'react';
import { FileText, Upload, X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface FileUploadDropzoneProps {
  label?: string;
  accept?: string;
  files: string[];
  onAddFiles: (names: string[]) => void;
  onRemoveFile?: (index: number) => void;
  helperText?: string;
  className?: string;
}

export const FileUploadDropzone: React.FC<FileUploadDropzoneProps> = ({
  label = 'Upload Supporting Documents',
  accept = '.pdf,.jpg,.jpeg,.png',
  files,
  onAddFiles,
  onRemoveFile,
  helperText = 'Demo upload: only file names are recorded in session memory (PDF, JPG, PNG).',
  className,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected) return;
    onAddFiles(Array.from(selected).map((f) => f.name));
    e.target.value = '';
  };

  return (
    <div className={cn('space-y-2', className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center transition-colors hover:border-brand-blue hover:bg-blue-50/40"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-blue shadow-sm">
          <Upload className="h-5 w-5" />
        </div>
        <p className="mt-2.5 text-xs font-semibold text-brand-text">{label}</p>
        <p className="mt-1 text-[11px] text-brand-muted">{helperText}</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          onChange={handleChange}
          className="hidden"
        />
      </div>

      {files.length > 0 && (
        <ul className="space-y-1.5">
          {files.map((name, idx) => (
            <li
              key={`${name}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
            >
              <span className="flex items-center gap-2 truncate text-brand-text">
                <FileText className="h-3.5 w-3.5 shrink-0 text-brand-blue" />
                <span className="truncate">{name}</span>
              </span>
              {onRemoveFile && (
                <button
                  type="button"
                  onClick={() => onRemoveFile(idx)}
                  className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-status-error"
                  aria-label={`Remove ${name}`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
