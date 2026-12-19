import { z } from 'zod';

export function sanitizeText(value: string): string {
  return value.replace(/[<>]/g, '').trim();
}

export const emailOrIdSchema = z
  .string()
  .trim()
  .min(3, 'Enter a valid email or user ID');

export const loginSchema = z.object({
  identifier: emailOrIdSchema,
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export const csvDownload = (filename: string, rows: Array<Record<string, string | number | boolean | undefined>>): void => {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (val: string | number | boolean | undefined) => {
    const str = val === undefined || val === null ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
