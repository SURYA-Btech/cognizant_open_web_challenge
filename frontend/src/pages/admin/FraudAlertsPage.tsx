import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, ShieldAlert, Search } from 'lucide-react';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import type { FraudAlert } from '@/types/request';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSkeleton } from '@/components/common/EmptyState';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/context/ToastContext';
import { formatINR } from '@/utils/currency';
import { formatDateTime } from '@/utils/dates';

export const FraudAlertsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ['fraud-alerts'],
    queryFn: () => hospitalRequestService.getFraudAlerts(),
  });

  const handleUpdate = async (alert: FraudAlert, status: FraudAlert['status'], remarks: string) => {
    await hospitalRequestService.updateFraudAlert(alert.id, status, remarks);
    await queryClient.invalidateQueries({ queryKey: ['fraud-alerts'] });
    toast({
      title: `${alert.alertId} marked as ${status}`,
      variant: status === 'Confirmed Risk' ? 'warning' : 'success',
    });
  };

  if (isLoading) return <LoadingSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#0A1F44]">Fraud Detection &amp; Risk Alerts</h2>
        <p className="text-xs text-brand-muted">
          Illustrative anomaly flags raised by the simulated Fraud Detection Agent. AI never auto-rejects claims — human investigation is mandatory.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {alerts.map((alert) => (
          <Card
            key={alert.id}
            className={`p-5 space-y-3 border-l-4 ${
              alert.severity === 'High'
                ? 'border-l-red-500'
                : alert.severity === 'Medium'
                  ? 'border-l-amber-500'
                  : 'border-l-blue-400'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#0A1F44]">{alert.alertId}</span>
                  <StatusBadge status={alert.severity} />
                  <StatusBadge status={alert.status} />
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-brand-text">
                  {alert.patientName} ({alert.patientId}) — {alert.hospitalName}
                </h3>
                <p className="text-[11px] text-brand-muted">
                  Req: {alert.requestId} • Policy: {alert.policyNumber} • Detected {formatDateTime(alert.detectedAt)}
                </p>
              </div>
              <Badge variant={alert.riskScore >= 65 ? 'error' : alert.riskScore >= 35 ? 'warning' : 'blue'}>
                Risk {alert.riskScore}/100
              </Badge>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${
                  alert.riskScore >= 65
                    ? 'bg-red-500'
                    : alert.riskScore >= 35
                      ? 'bg-amber-500'
                      : 'bg-blue-500'
                }`}
                style={{ width: `${alert.riskScore}%` }}
              />
            </div>

            <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
              <p className="font-bold text-brand-navy flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                Flagged Amount: {formatINR(alert.flaggedAmount)}
              </p>
              <ul className="list-disc pl-5 text-[11px] text-brand-muted space-y-0.5">
                {alert.reasons.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleUpdate(alert, 'Under Investigation', 'Assigned for analyst review.')}
              >
                <Search className="h-3.5 w-3.5" />
                Investigate
              </Button>
              <Button
                size="sm"
                variant="success"
                onClick={() => handleUpdate(alert, 'Cleared', 'Verified supporting documents — false positive.')}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Clear Alert
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleUpdate(alert, 'Confirmed Risk', 'Escalated to SIU investigation.')}
              >
                Confirm Risk
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
