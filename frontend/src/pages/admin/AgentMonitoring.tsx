import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Activity, ArrowDown, Bot, CheckCircle2, Database, Server, ShieldCheck } from 'lucide-react';
import { agentService } from '@/services/api/assistantService';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/utils/dates';

export const AgentMonitoring: React.FC = () => {
  const { data: agents = [], isLoading } = useQuery({
    queryKey: ['agent-statuses'],
    queryFn: () => agentService.getAgentStatuses(),
  });
  const { data: logs = [] } = useQuery({
    queryKey: ['agent-logs'],
    queryFn: () => agentService.getActivityLogs(),
  });

  if (isLoading) return <LoadingSkeleton />;

  const flowNodes = [
    { label: 'User Request', sub: 'Customer / Hospital / Admin / HR', icon: Activity },
    { label: 'Insurance Orchestrator', sub: 'LangGraph Intent Router', icon: Bot },
    { label: 'Specialized Agent', sub: 'Policy / Claims / Hospital / Support', icon: ShieldCheck },
    { label: 'Backend Service', sub: 'FastAPI Domain Services', icon: Server },
    { label: 'Result & Guardrails', sub: 'PostgreSQL / Human Review', icon: Database },
    { label: 'Final Response', sub: 'Structured UI Card + Audit Log', icon: CheckCircle2 },
  ];

  const humanQueue = logs.filter((l) => l.toolStatus === 'Awaiting Human Approval');

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-brand-navy">AI Agent Monitoring & Operations</h2>
        <p className="text-xs text-brand-muted">
          Simulated telemetry for multi-agent orchestration. Sensitive patient records are never exposed in logs.
        </p>
      </div>

      {/* Agent Cards */}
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
                <h3 className="text-sm font-bold text-brand-navy">{a.name}</h3>
                <p className="mt-0.5 text-[11px] text-brand-muted line-clamp-2">{a.description}</p>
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
                  <p className="font-bold text-status-success">{a.successfulRequests} ({successRate}%)</p>
                </div>
                <div>
                  <p className="text-brand-muted">Failed</p>
                  <p className="font-bold text-status-error">{a.failedRequests}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Workflow Visualization + Human Approval Queue */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Orchestration Architecture</CardTitle>
            <CardDescription>Vertical LangGraph execution pipeline</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-1.5">
            {flowNodes.map((n, i) => {
              const Icon = n.icon;
              return (
                <React.Fragment key={n.label}>
                  <div className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-brand-blue shadow-sm">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-brand-navy">{n.label}</p>
                      <p className="text-[10px] text-brand-muted">{n.sub}</p>
                    </div>
                  </div>
                  {i < flowNodes.length - 1 && (
                    <ArrowDown className="h-3.5 w-3.5 text-brand-teal" />
                  )}
                </React.Fragment>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Agent Activity & Traces</CardTitle>
                <CardDescription>No sensitive PII or internal reasoning exposed</CardDescription>
              </div>
              <Badge variant="warning">{humanQueue.length} Human Approval Needed</Badge>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-brand-muted">
                <tr>
                  <th className="px-3 py-2.5">Trace ID</th>
                  <th className="px-3 py-2.5">Route</th>
                  <th className="px-3 py-2.5">Request Type</th>
                  <th className="px-3 py-2.5">Duration</th>
                  <th className="px-3 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-3 py-2.5 font-mono font-bold text-brand-navy">
                      {l.traceId}
                      <span className="block font-sans text-[10px] font-normal text-brand-muted">
                        {formatDateTime(l.timestamp)}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[11px]">
                      {l.sourceAgent} → <span className="font-semibold text-brand-teal">{l.targetAgent}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <p className="font-medium">{l.requestType}</p>
                      <p className="text-[10px] text-brand-muted">{l.summary}</p>
                      {l.errorDetail && (
                        <p className="font-mono text-[10px] text-status-error">{l.errorDetail}</p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 font-mono">{l.durationMs} ms</td>
                    <td className="px-3 py-2.5"><StatusBadge status={l.toolStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
