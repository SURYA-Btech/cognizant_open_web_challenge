import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, ChevronDown, HelpCircle, PhoneCall, Plus } from 'lucide-react';
import { customerService } from '@/services/api/customerService';
import { FAQS } from '@/services/mocks/mockData';
import type { SupportTicket } from '@/types/customer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useToast } from '@/context/ToastContext';
import { formatDate } from '@/utils/dates';

export const SupportPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: tickets = [] } = useQuery({
    queryKey: ['support-tickets'],
    queryFn: () => customerService.getTickets(),
  });

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<SupportTicket['category']>('Policy');
  const [priority, setPriority] = useState<SupportTicket['priority']>('Medium');
  const [description, setDescription] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [submitting, setSubmitting] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      toast({ title: 'Enter subject and description', variant: 'error' });
      return;
    }
    setSubmitting(true);
    try {
      const created = await customerService.createTicket({
        subject,
        category,
        priority,
        description,
      });
      await queryClient.invalidateQueries({ queryKey: ['support-tickets'] });
      setSubject('');
      setDescription('');
      toast({ title: 'Support ticket created', description: `Ticket ${created.id} logged.`, variant: 'success' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEscalate = async (ticketId: string) => {
    await customerService.escalateTicket(ticketId);
    await queryClient.invalidateQueries({ queryKey: ['support-tickets'] });
    toast({ title: 'Escalation requested', description: `${ticketId} escalated to senior desk.`, variant: 'warning' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">Customer Support</h2>
        <p className="text-xs text-brand-muted">
          Raise a support ticket, register a complaint, track ticket status, or request escalation.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Raise Support Ticket / Complaint</CardTitle>
            <CardDescription>All submissions are stored in mock session memory</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Subject</Label>
                <Input
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Briefly describe your issue or request"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Category</Label>
                  <Select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SupportTicket['category'])}
                  >
                    <option value="Policy">Policy</option>
                    <option value="Claim">Claim</option>
                    <option value="Billing">Billing</option>
                    <option value="Hospital Network">Hospital Network</option>
                    <option value="Complaint">Complaint</option>
                    <option value="Technical">Technical</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Priority</Label>
                  <Select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as SupportTicket['priority'])}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Details</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Include policy number or claim ID if relevant..."
                />
              </div>
              <Button type="submit" disabled={submitting}>
                <Plus className="h-4 w-4" />
                {submitting ? 'Submitting...' : 'Submit Ticket'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-brand-teal" />
              Contact Support (Demo)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs text-brand-muted">
            <p><strong className="text-brand-text">Helpline:</strong> 1800-000-0123</p>
            <p><strong className="text-brand-text">Email:</strong> support@medisure-demo.example</p>
            <p><strong className="text-brand-text">Grievance Desk:</strong> grievance@medisure-demo.example</p>
            <p><strong className="text-brand-text">Hours:</strong> Mon–Sat, 9:00 AM – 7:00 PM IST</p>
          </CardContent>
        </Card>
      </div>

      {/* Tickets List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Support Tickets</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {tickets.map((t) => (
            <div
              key={t.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono font-bold text-brand-navy">{t.id}</span>
                  <StatusBadge status={t.status} />
                  <span className="text-[11px] text-brand-muted">
                    {t.category} • {t.priority} priority
                  </span>
                </div>
                <p className="font-bold text-brand-text">{t.subject}</p>
                <p className="text-brand-muted">{t.description}</p>
                <p className="text-[10px] text-slate-400">
                  Created {formatDate(t.createdAt)} • Updated {formatDate(t.updatedAt)}
                </p>
              </div>
              {t.status !== 'Resolved' && t.status !== 'Escalated' && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleEscalate(t.id)}
                  className="shrink-0"
                >
                  <AlertTriangle className="h-3.5 w-3.5 text-status-warning" />
                  Escalate
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* FAQs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-brand-blue" />
            Frequently Asked Questions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {FAQS.map((faq, idx) => (
            <div key={faq.question} className="rounded-xl border border-slate-200 bg-slate-50/50">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-bold text-brand-text"
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                />
              </button>
              {openFaq === idx && (
                <p className="border-t border-slate-200/70 bg-white px-4 py-3 text-xs text-brand-muted">
                  {faq.answer}
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
