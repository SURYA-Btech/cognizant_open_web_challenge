import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Activity,
  ArrowRight,
  Bot,
  ChevronDown,
  ChevronUp,
  Database,
  FileSearch,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { agentCommunicationService } from '@/services/api/agentCommunicationService';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/utils/dates';

export const AgentMonitoring: React.FC = () => {
  const { data: agents = [], isLoading } = useQuery({
    queryKey: ['agent-statuses'],
    queryFn: () => agentCommunicationService.getAgentStatuses(),
  });
  const { data: requests = [] } = useQuery({
    queryKey: ['insurance-hospital-requests'],
    queryFn: () => hospitalRequestService.getInsuranceHospitalRequests(),
  });

  const [agentFilter, setAgentFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [requestSearch, setRequestSearch] = useState('');
  const [expandedReqId, setExpandedReqId] = useState<string | null>('REQ1001');

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (statusFilter !== 'All' && r.agentStatus !== statusFilter) return false;
      if (
        requestSearch.trim() &&
        !`${r.requestId} ${r.patientName} ${r.policyNumber}`
          .toLowerCase()
          .includes(requestSearch.toLowerCase())
      ) {
        return false;
      }
      if (
        agentFilter !== 'All' &&
        !r.events.some(
          (e) => e.sendingAgent.includes(agentFilter) || e.receivingAgent.includes(agentFilter),
        )
      ) {
        return false;
      }
      return true;
    });
  }, [requests, agentFilter, statusFilter, requestSearch]);

  if (isLoading) return <LoadingSkeleton />;

  const workflowNodes = [
    { label: 'Hospital AI Agent', sub: 'NovaCare intake', icon: Bot, tone: 'bg-teal-600 text-white' },
    { label: 'Insurance AI Agent', sub: 'API gateway', icon: ShieldCheck, tone: 'bg-[#0A1F44] text-white' },
    { label: 'Policy Verification', sub: 'Limits & status', icon: Database, tone: 'bg-blue-600 text-white' },
    { label: 'Claim & Doc Agents', sub: 'Bill extraction', icon: FileSearch, tone: 'bg-indigo-600 text-white' },
    { label: 'Fraud Detection', sub: 'Risk scoring', icon: ShieldAlert, tone: 'bg-amber-600 text-white' },
    { label: 'Recommendation', sub: 'Human review brief', icon: Sparkles, tone: 'bg-emerald-600 text-white' },
  ];

  const manualQueue = requests.filter((r) => r.requiresManualReview);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1F44]">
            Multi-Agent AI Activity Center (7 Agents)
          </h2>
          <p className="text-xs text-brand-muted">
            Simulated operational telemetry across Hospital and Insurance agents. Private LLM reasoning is never exposed.
          </p>
        </div>
        <Badge variant="warning">Demo Mode — Mock Events</Badge>
      </div>

      {/* Interactive Workflow Visualization */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-brand-blue" />
            End-to-End Multi-Agent Communication Pipeline
          </CardTitle>
          <CardDescription>
            How requests move from NovaCare Hospital through MediSure AI&apos;s specialist agents
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {workflowNodes.map((n, i) => {
              const Icon = n.icon;
              return (
                <React.Fragment key={n.label}>
                  <div className="flex min-w-[130px] flex-1 flex-col items-center rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-center">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl shadow-sm ${n.tone}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="mt-2 text-[11px] font-bold text-[#0A1F44]">{n.label}</p>
                    <p className="text-[10px] text-brand-muted">{n.sub}</p>
                  </div>
                  {i < workflowNodes.length - 1 && (
                    <ArrowRight className="hidden h-4 w-4 shrink-0 text-brand-blue xl:block" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 7 Agent Status Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {agents.map((a) => {
          const successRate = a.requestsProcessed
            ? ((a.successfulRequests / a.requestsProcessed) * 100).toFixed(1)
            : '100.0';
          return (
            <Card key={a.id} className="p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl ai-gradient text-white">
                  <Bot className="h-4 w-4" />
                </div>
                <StatusBadge status={a.availability} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0A1F44]">{a.name}</h3>
                <p className="mt-0.5 text-[11px] font-medium text-teal-700">{a.role}</p>
                <p className="mt-1 text-[11px] text-brand-muted line-clamp-2">{a.description}</p>
              </div>
              <div className="rounded-lg bg-blue-50/50 border border-blue-100 px-2.5 py-1.5 text-[10px]">
                <span className="font-semibold text-brand-navy">Current Task:</span> {a.currentTask || 'Idle'}
              </div>
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px]">
                <div>
                  <p className="text-brand-muted">Processed</p>
                  <p className="font-bold text-brand-text">{a.requestsProcessed}</p>
                </div>
                <div>
                  <p className="text-brand-muted">Avg Latency</p>
                  <p className="font-bold text-brand-blue">{a.avgResponseTimeMs} ms</p>
                </div>
                <div>
                  <p className="text-brand-muted">Success</p>
                  <p className="font-bold text-status-success">{successRate}%</p>
                </div>
                <div>
                  <p className="text-brand-muted">Active Req</p>
                  <p className="font-mono font-bold text-brand-navy">{a.activeRequestId || '—'}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Expandable Communication Traces with Filters */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Expandable Agent Communication Traces</CardTitle>
              <CardDescription>Filter by agent, request ID, or processing status</CardDescription>
            </div>
            <Badge variant="warning">{manualQueue.length} Human Review Needed</Badge>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Input
              value={requestSearch}
              onChange={(e) => setRequestSearch(e.target.value)}
              placeholder="Search Request ID, patient, policy..."
              className="h-9 max-w-xs text-xs"
            />
            <Select value={agentFilter} onChange={(e) => setAgentFilter(e.target.value)} className="h-9 w-52 text-xs">
              <option value="All">All Agents</option>
              <option value="Hospital AI Agent">Hospital AI Agent</option>
              <option value="Insurance AI Agent">Insurance AI Agent</option>
              <option value="Policy Verification Agent">Policy Verification Agent</option>
              <option value="Claim Processing Agent">Claim Processing Agent</option>
              <option value="Fraud Detection Agent">Fraud Detection Agent</option>
              <option value="Document Analysis Agent">Document Analysis Agent</option>
              <option value="Recommendation Agent">Recommendation Agent</option>
            </Select>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 w-48 text-xs">
              <option value="All">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="Processing">Processing</option>
              <option value="Pending">Pending</option>
              <option value="Manual Review Required">Manual Review Required</option>
              <option value="Failed">Failed</option>
              <option value="Retry Required">Retry Required</option>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {filteredRequests.map((req) => {
            const open = expandedReqId === req.requestId;
            return (
              <div key={req.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <button
                  type="button"
                  onClick={() => setExpandedReqId(open ? null : req.requestId)}
                  className="flex w-full flex-wrap items-center justify-between gap-2 px-4 py-3 text-left text-xs hover:bg-slate-50"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-[#0A1F44]">{req.requestId}</span>
                    <span className="font-semibold text-brand-text">
                      {req.patientName} ({req.patientId})
                    </span>
                    <Badge variant="blue">{req.requestType}</Badge>
                    <StatusBadge status={req.agentStatus} />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-brand-muted">
                    <span>{req.events.length} events</span>
                    {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </button>
                {open && (
                  <div className="border-t border-slate-100 bg-slate-50/70 p-4 space-y-2">
                    {req.events.map((ev) => (
                      <div key={ev.id} className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3 text-xs">
                        <div>
                          <p className="font-bold text-brand-navy">
                            {ev.sendingAgent} → <span className="text-brand-teal">{ev.receivingAgent}</span>
                          </p>
                          <p className="mt-0.5 font-medium text-brand-text">
                            {ev.taskType}: {ev.action}
                          </p>
                          <p className="text-[11px] text-brand-muted">{ev.summary}</p>
                        </div>
                        <div className="text-right space-y-1">
                          <StatusBadge status={ev.status} />
                          <p className="text-[10px] text-slate-400">
                            {formatDateTime(ev.timestamp)}
                            {ev.durationMs ? ` • ${ev.durationMs}ms` : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
};
