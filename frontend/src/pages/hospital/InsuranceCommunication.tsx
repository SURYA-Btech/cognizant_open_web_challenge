import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Download,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { verificationService } from '@/services/api/verificationService';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import { AgentCommTimeline } from '@/components/agents/AgentCommTimeline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ActivityTimeline } from '@/components/common/ActivityTimeline';
import { useToast } from '@/context/ToastContext';
import { csvDownload } from '@/utils/validation';
import { formatINR } from '@/utils/currency';
import { formatDateTime } from '@/utils/dates';

interface CommMessage {
  id: string;
  sender: 'hospital' | 'insurance';
  text: string;
  timestamp: string;
  ref?: string;
}

export const InsuranceCommunication: React.FC = () => {
  const { toast } = useToast();
  const { data: batches = [] } = useQuery({
    queryKey: ['bulk-batches'],
    queryFn: () => verificationService.getBulkBatches(),
  });
  const { data: hospitalRequests = [] } = useQuery({
    queryKey: ['hospital-requests'],
    queryFn: () => hospitalRequestService.getHospitalRequests(),
  });
  const latestRequest = hospitalRequests[0];

  const activeBatch = batches[0];
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<CommMessage[]>([
    {
      id: 'm1',
      sender: 'hospital',
      text: 'Verify the insurance eligibility of these 10 patients scheduled for admission.',
      timestamp: '08:30 AM',
      ref: activeBatch?.requestId ?? 'BLK-2026-091',
    },
    {
      id: 'm2',
      sender: 'insurance',
      text: 'Request received and hospital identity verified (HOSP-01). Policy Agent queried 10 records and generated a consolidated eligibility report.',
      timestamp: '08:30 AM',
      ref: activeBatch?.requestId ?? 'BLK-2026-091',
    },
  ]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const text = message.trim();
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'hospital', text, timestamp: 'Just now' },
      {
        id: `a-${Date.now() + 1}`,
        sender: 'insurance',
        text: `Acknowledged via mock A2A bridge. Reference ${activeBatch?.requestId ?? 'BLK-2026-091'} contains the latest structured eligibility outcomes. Real backend communication will route via FastAPI & LangGraph.`,
        timestamp: 'Just now',
      },
    ]);
    setMessage('');
  };

  return (
    <div className="space-y-6">
      {/* Header Connection Strip */}
      <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-white p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-brand-navy">
            Hospital–Insurance Communication
          </h2>
          <p className="text-xs text-brand-muted">
            Authorized agent-to-agent (A2A) exchange via backend API bridge — no direct database access.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl ai-gradient-subtle px-4 py-2.5 border border-blue-200/70 text-xs font-bold text-brand-navy">
          <span className="flex items-center gap-1.5">
            <Bot className="h-4 w-4 text-brand-teal" />
            Hospital AI Agent
          </span>
          <ArrowRight className="h-4 w-4 text-brand-blue" />
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-brand-blue" />
            Insurance AI Agent
          </span>
          <Badge variant="success" className="ml-1">Connected (Mock)</Badge>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {/* Conversation Panel */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardHeader className="border-b border-slate-100 pb-3">
            <div className="flex items-center justify-between">
              <CardTitle>A2A Message Channel</CardTitle>
              <Badge variant="teal">Ref: {activeBatch?.requestId ?? 'BLK-2026-091'}</Badge>
            </div>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col pt-4 gap-4">
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'hospital' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-xs ${
                      m.sender === 'hospital'
                        ? 'bg-brand-navy text-white rounded-tr-sm'
                        : 'border border-teal-200 bg-teal-50/50 text-brand-text rounded-tl-sm'
                    }`}
                  >
                    <p className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${m.sender === 'hospital' ? 'text-teal-300' : 'text-brand-teal'}`}>
                      {m.sender === 'hospital' ? 'Hospital AI Agent' : 'Insurance AI Agent'}
                    </p>
                    <p>{m.text}</p>
                    <p className={`mt-1 text-[10px] ${m.sender === 'hospital' ? 'text-blue-200' : 'text-slate-400'}`}>
                      {m.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleSend} className="flex gap-2 border-t border-slate-100 pt-3">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Send a follow-up query to the Insurance AI Agent..."
                className="text-xs"
              />
              <Button type="submit" variant="teal">
                <Send className="h-4 w-4" />
                Send
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Agent Activity Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-brand-blue" />
              Agent Activity Timeline
            </CardTitle>
            <CardDescription>Verified orchestration steps</CardDescription>
          </CardHeader>
          <CardContent>
            {activeBatch ? (
              <ActivityTimeline
                items={activeBatch.agentSteps.map((s) => ({
                  title: s.step,
                  subtitle: s.detail,
                  date: s.timestamp,
                  status: 'completed',
                }))}
              />
            ) : (
              <p className="text-xs text-brand-muted">No batch trace yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Live Request A2A Communication Trace */}
      {latestRequest && (
        <Card className="p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0A4D68]">
                Latest A2A Request Trace — {latestRequest.requestId} ({latestRequest.patientName})
              </h3>
              <p className="text-[11px] text-brand-muted">
                {latestRequest.requestType} • Policy {latestRequest.policyNumber}
              </p>
            </div>
            <StatusBadge status={latestRequest.requestStatus} />
          </div>
          <AgentCommTimeline
            steps={latestRequest.events.map((e) => ({
              label: e.action,
              status:
                e.status === 'Failed'
                  ? 'error'
                  : e.status === 'Manual Review Required'
                    ? 'manual_review'
                    : 'completed',
              agent: e.sendingAgent,
              receivingAgent: e.receivingAgent,
              taskType: e.taskType,
              timestamp: e.timestamp,
              durationMs: e.durationMs,
              summary: e.summary,
            }))}
            requestId={latestRequest.requestId}
            defaultExpanded
          />
        </Card>
      )}

      {/* Structured Verification Results */}
      {activeBatch && (
        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Structured Verification Results — {activeBatch.requestId}</CardTitle>
              <CardDescription>
                Generated {formatDateTime(activeBatch.submittedAt)} • {activeBatch.totalRecords} patients
              </CardDescription>
            </div>
            <Button
              size="sm"
              variant="navy"
              onClick={() => {
                csvDownload(
                  `a2a_report_${activeBatch.requestId}.csv`,
                  activeBatch.results.map((r) => ({
                    PatientID: r.patientId,
                    PatientName: r.patientName,
                    PolicyNumber: r.policyNumber,
                    Status: r.verificationStatus,
                    Eligibility: r.coverageEligibility,
                    AvailableCoverINR: r.availableCoverage,
                  })),
                );
                toast({ title: 'A2A report downloaded', variant: 'success' });
              }}
            >
              <Download className="h-4 w-4" />
              Download Report
            </Button>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-3 py-2.5">Patient ID</th>
                  <th className="px-3 py-2.5">Patient Name</th>
                  <th className="px-3 py-2.5">Policy No.</th>
                  <th className="px-3 py-2.5">Network</th>
                  <th className="px-3 py-2.5">Available Cover</th>
                  <th className="px-3 py-2.5">Verification Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeBatch.results.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono font-semibold text-brand-navy">{r.patientId}</td>
                    <td className="px-3 py-2.5 font-medium">{r.patientName}</td>
                    <td className="px-3 py-2.5 font-mono">{r.policyNumber}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={r.networkStatus} /></td>
                    <td className="px-3 py-2.5 font-bold">{formatINR(r.availableCoverage)}</td>
                    <td className="px-3 py-2.5"><StatusBadge status={r.verificationStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-brand-muted">
              <CheckCircle2 className="h-3.5 w-3.5 text-status-success" />
              Only authorized policy eligibility metadata is displayed. No sensitive clinical notes are shared in agent communication logs.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
