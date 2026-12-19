import React from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';

interface FormState {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export const ContactForm: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [form, setForm] = React.useState<FormState>({
    fullName: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = React.useState<FormErrors>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (form.fullName.trim().length < 2) {
      next.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (form.subject.trim().length < 3) {
      next.subject = 'Please provide a brief subject.';
    }
    if (form.message.trim().length < 10) {
      next.message = 'Please enter a message (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 650));
    setSubmitting(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50/70 px-6 py-10 text-center animate-fade-in">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-base font-bold text-brand-navy">Message Received (Demo Mode)</h3>
        <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-brand-muted">
          Thank you, <span className="font-semibold text-brand-navy">{form.fullName}</span>. Your
          inquiry regarding &ldquo;{form.subject}&rdquo; has been validated and recorded locally for
          demonstration purposes.
        </p>
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={() => {
            setForm({ fullName: '', email: '', subject: '', message: '' });
            setSubmitted(false);
          }}
        >
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className={compact ? 'grid gap-4 sm:grid-cols-2' : 'grid gap-4 md:grid-cols-2'}>
        <div className="space-y-1.5">
          <Label htmlFor="contact-fullName">Full Name *</Label>
          <Input
            id="contact-fullName"
            placeholder="e.g. Priya Sharma"
            value={form.fullName}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            aria-invalid={Boolean(errors.fullName)}
          />
          {errors.fullName && <p className="text-[11px] font-medium text-red-600">{errors.fullName}</p>}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-email">Email Address *</Label>
          <Input
            id="contact-email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="text-[11px] font-medium text-red-600">{errors.email}</p>}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-subject">Subject *</Label>
        <Input
          id="contact-subject"
          placeholder="e.g. Question about family health coverage"
          value={form.subject}
          onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
          aria-invalid={Boolean(errors.subject)}
        />
        {errors.subject && <p className="text-[11px] font-medium text-red-600">{errors.subject}</p>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-message">Message *</Label>
        <Textarea
          id="contact-message"
          rows={compact ? 4 : 5}
          placeholder="Tell us how MediSure AI can help..."
          value={form.message}
          onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          aria-invalid={Boolean(errors.message)}
        />
        {errors.message && <p className="text-[11px] font-medium text-red-600">{errors.message}</p>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-[11px] text-brand-muted">
          Demo form: submissions stay local and are not emailed.
        </span>
        <Button type="submit" variant="navy" disabled={submitting}>
          <Send className="h-3.5 w-3.5" />
          {submitting ? 'Sending...' : 'Send Message'}
        </Button>
      </div>
    </form>
  );
};
