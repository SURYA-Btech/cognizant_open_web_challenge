import React from 'react';
import { FileText, UploadCloud, X } from 'lucide-react';
import { cn } from '@/utils/cn';

interface DocumentUploaderProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  accept?: string;
  helperText?: string;
}

export const DocumentUploader: React.FC<DocumentUploaderProps> = ({
  selectedFile,
  onFileSelect,
  accept = '.pdf,.png,.jpg,.jpeg,.doc,.docx',
  helperText = 'PDF, JPG, PNG or DOCX (Demo Mode processes metadata locally only — do not upload sensitive personal records)',
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = React.useState(false);

  const handleFiles = (files: FileList | null) => {
    if (files && files[0]) {
      onFileSelect(files[0]);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(e) => handleFiles(e.target.files)}
        className="sr-only"
        aria-label="Upload policy document"
      />

      {!selectedFile ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={cn(
            'flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-all',
            dragActive
              ? 'border-brand-blue bg-blue-50/70'
              : 'border-slate-300 bg-brand-surface hover:border-brand-blue hover:bg-blue-50/30',
          )}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-blue shadow-sm">
            <UploadCloud className="h-6 w-6" />
          </div>
          <p className="mt-3 text-sm font-bold text-brand-navy">
            Click to upload or drag &amp; drop a policy document
          </p>
          <p className="mt-1 max-w-md text-[11px] leading-relaxed text-brand-muted">{helperText}</p>
        </button>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-teal shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-brand-navy">{selectedFile.name}</p>
              <p className="text-[11px] text-brand-muted">
                {(selectedFile.size / 1024).toFixed(1)} KB • Ready for demo extraction
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onFileSelect(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
            className="rounded-lg p-1.5 text-brand-muted hover:bg-white hover:text-red-600"
            aria-label="Remove selected file"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};
