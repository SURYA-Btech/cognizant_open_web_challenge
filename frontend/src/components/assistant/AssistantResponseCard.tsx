import React from 'react';
import {
  AlertCircle,
  Building2,
  Calculator,
  CheckCircle2,
  FileCheck2,
  Receipt,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import type { AssistantAction, ChatMessage } from '@/types/agent';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatINR } from '@/utils/currency';
import { formatDate } from '@/utils/dates';

interface AssistantResponseCardProps {
  message: ChatMessage;
  onAction: (action: AssistantAction, msgId: string) => void;
}

export const AssistantResponseCard: React.FC<AssistantResponseCardProps> = ({
  message,
  onAction,
}) => {
  const data = message.data as Record<string, unknown> | undefined;
  if (!data || !message.responseType || message.responseType === 'text') {
    return null;
  }

  // CORE HOSPITAL VERIFICATION RESULT CARD (PAT1001 / POL1001)
  if (message.responseType === 'patient_verification') {
    const eligible = String(data.cashless_eligibility) === 'Eligible';
    return (
      <div className="mt-2.5 overflow-hidden rounded-xl border border-teal-200 bg-white shadow-sm text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-[#0A4D68] to-[#0D9488] px-3.5 py-2.5 text-white">
          <span className="flex items-center gap-1.5 font-bold">
            <ShieldCheck className="h-4 w-4 text-teal-200" />
            Insurance Verification Result
          </span>
          <div className="flex items-center gap-1.5">
            <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[10px] font-bold">
              {String(data.request_id)}
            </span>
            <Badge className="bg-amber-300/95 text-slate-900 border-0 text-[9px] font-bold">
              Demo Mode
            </Badge>
          </div>
        </div>

        <div className="p-3.5 space-y-3">
          <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
            <div>
              <p className="text-[10px] text-brand-muted">Patient ID</p>
              <p className="font-mono font-bold text-[#0A4D68]">{String(data.patient_id)}</p>
            </div>
            <div>
              <p className="text-[10px] text-brand-muted">Patient Name</p>
              <p className="font-bold text-brand-text">{String(data.patient_name)}</p>
            </div>
            <div>
              <p className="text-[10px] text-brand-muted">Policy Number</p>
              <p className="font-mono font-bold text-brand-navy">{String(data.policy_number)}</p>
            </div>
            <div>
              <p className="text-[10px] text-brand-muted">Insurance Company</p>
              <p className="font-semibold text-brand-text">{String(data.insurance_company)}</p>
            </div>
            <div>
              <p className="text-[10px] text-brand-muted">Policy Status</p>
              <StatusBadge status={String(data.policy_status)} className="mt-0.5" />
            </div>
            <div>
              <p className="text-[10px] text-brand-muted">Verification Status</p>
              <StatusBadge status={String(data.verification_status)} className="mt-0.5" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-teal-50/60 border border-teal-100 p-3 sm:grid-cols-4">
            <div>
              <p className="text-[10px] text-brand-muted">Total Coverage</p>
              <p className="font-bold text-brand-navy">{formatINR(Number(data.total_coverage || 0))}</p>
            </div>
            <div>
              <p className="text-[10px] text-brand-muted">Used Coverage</p>
              <p className="font-semibold text-amber-700">{formatINR(Number(data.used_coverage || 0))}</p>
            </div>
            <div>
              <p className="text-[10px] text-brand-muted">Remaining Coverage</p>
              <p className="font-extrabold text-teal-700">{formatINR(Number(data.remaining_coverage || 0))}</p>
            </div>
            <div>
              <p className="text-[10px] text-brand-muted">Cashless Eligibility</p>
              <Badge variant={eligible ? 'success' : 'error'} className="mt-0.5">
                {String(data.cashless_eligibility)}
              </Badge>
            </div>
          </div>

          {Boolean(data.applicable_limit) && (
            <p className="text-[11px] text-brand-muted">
              <strong className="text-brand-text">Applicable Limits:</strong> {String(data.applicable_limit)}
            </p>
          )}
        </div>
      </div>
    );
  }

  // HOSPITAL BILL SUMMARY CARD
  if (message.responseType === 'bill_summary') {
    return (
      <div className="mt-2.5 rounded-xl border border-blue-200 bg-blue-50/40 p-3.5 text-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-bold text-brand-navy">
            <Receipt className="h-4 w-4 text-brand-blue" />
            Bill Summary • {String(data.bill_number)}
          </span>
          <StatusBadge status={String(data.claim_status)} />
        </div>
        <p className="text-brand-muted">
          {String(data.patient_name)} ({String(data.patient_id)}) — {String(data.treatment)}
        </p>
        <div className="grid grid-cols-3 gap-2 rounded-lg bg-white p-2.5 border border-slate-200">
          <div>
            <p className="text-[10px] text-brand-muted">Total Bill</p>
            <p className="font-bold text-brand-navy">{formatINR(Number(data.total_amount || 0))}</p>
          </div>
          <div>
            <p className="text-[10px] text-brand-muted">Est. Insurance</p>
            <p className="font-bold text-teal-700">{formatINR(Number(data.estimated_insurance_coverage || 0))}</p>
          </div>
          <div>
            <p className="text-[10px] text-brand-muted">Est. Patient Payable</p>
            <p className="font-bold text-brand-text">{formatINR(Number(data.estimated_patient_payable || 0))}</p>
          </div>
        </div>
        <p className="text-[10px] text-amber-800">
          Estimated coverage is indicative only; approved coverage must come from the insurance backend.
        </p>
      </div>
    );
  }

  // PENDING HOSPITAL REQUESTS CARD
  if (message.responseType === 'pending_requests') {
    const requests = (data.requests as Array<Record<string, unknown>>) ?? [];
    return (
      <div className="mt-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs space-y-2">
        <p className="font-bold text-brand-navy">Hospital Requests ({requests.length})</p>
        {requests.length === 0 ? (
          <p className="text-brand-muted">No matching requests found.</p>
        ) : (
          <div className="space-y-1.5">
            {requests.map((r) => (
              <div key={String(r.request_id)} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 p-2 border border-slate-100">
                <div>
                  <span className="font-mono font-bold text-[#0A4D68]">{String(r.request_id)}</span>
                  <span className="ml-2 font-medium">{String(r.patient_name)} ({String(r.request_type)})</span>
                </div>
                <StatusBadge status={String(r.status)} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // FRAUD SUMMARY CARD (Insurance AI Assistant)
  if (message.responseType === 'fraud_summary') {
    const alerts = (data.alerts as Array<Record<string, unknown>>) ?? [];
    return (
      <div className="mt-2.5 rounded-xl border border-red-200 bg-red-50/40 p-3 text-xs space-y-2">
        <p className="flex items-center gap-1.5 font-bold text-red-900">
          <ShieldAlert className="h-4 w-4 text-status-error" />
          Flagged Fraud Risk Alerts ({alerts.length})
        </p>
        <div className="space-y-2">
          {alerts.map((a) => (
            <div key={String(a.alert_id)} className="rounded-lg border border-red-100 bg-white p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold text-brand-navy">{String(a.alert_id)} • {String(a.patient_name)}</span>
                <Badge variant={Number(a.risk_score) >= 65 ? 'error' : 'warning'}>
                  Risk Score: {String(a.risk_score)}/100
                </Badge>
              </div>
              <p className="mt-1 text-[11px] text-brand-muted">{String(a.reason)}</p>
              <p className="mt-1 text-[10px] font-semibold">
                {String(a.hospital_name)} • Flagged: {formatINR(Number(a.flagged_amount || 0))}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (message.responseType === 'policy_details') {
    return (
      <div className="mt-2.5 rounded-xl border border-blue-200/80 bg-blue-50/40 p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-bold text-brand-navy">
            <ShieldCheck className="h-4 w-4 text-brand-blue" />
            Policy Verification Result
          </span>
          <StatusBadge status={String(data.status || 'Active')} />
        </div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <div>
            <p className="text-[11px] text-brand-muted">Policy Number</p>
            <p className="font-bold text-brand-text">{String(data.policy_number)}</p>
          </div>
          <div>
            <p className="text-[11px] text-brand-muted">Sum Insured</p>
            <p className="font-bold text-brand-text">{formatINR(Number(data.sum_insured || 0))}</p>
          </div>
          <div>
            <p className="text-[11px] text-brand-muted">Remaining Coverage</p>
            <p className="font-semibold text-brand-teal">
              {formatINR(Number(data.remaining_coverage ?? data.sum_insured ?? 0))}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-brand-muted">Valid Until</p>
            <p className="font-semibold text-brand-text">{formatDate(String(data.expiry_date))}</p>
          </div>
        </div>
      </div>
    );
  }

  if (message.responseType === 'premium_quote') {
    return (
      <div className="mt-2.5 rounded-xl border border-teal-200 bg-teal-50/40 p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-bold text-brand-navy">
            <Calculator className="h-4 w-4 text-brand-teal" />
            Illustrative Quote Estimate
          </span>
          <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] text-brand-muted border">
            {String(data.quote_reference)}
          </span>
        </div>
        <p className="mt-1 font-semibold text-brand-text">{String(data.plan_name)}</p>
        <div className="mt-2 space-y-1 border-t border-teal-100 pt-2">
          <div className="flex justify-between">
            <span className="text-brand-muted">Base + Loading</span>
            <span>{formatINR(Number(data.base_premium || 0) + Number(data.age_loading || 0))}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-brand-muted">Discount</span>
            <span className="text-status-success">-{formatINR(Number(data.discount || 0))}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-brand-muted">Est. Tax (18% GST)</span>
            <span>{formatINR(Number(data.tax_amount || 0))}</span>
          </div>
          <div className="flex justify-between border-t border-teal-100 pt-1.5 font-bold text-brand-navy">
            <span>Total Estimated</span>
            <span>{formatINR(Number(data.total_estimated || 0))}/yr</span>
          </div>
        </div>
      </div>
    );
  }

  if (message.responseType === 'hospital_results') {
    const hospitals = (data.hospitals as Array<Record<string, unknown>>) ?? [];
    return (
      <div className="mt-2.5 space-y-2">
        {hospitals.map((h) => (
          <div key={String(h.id)} className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 font-bold text-brand-text">
                <Building2 className="h-3.5 w-3.5 text-brand-blue" />
                {String(h.name)}
              </div>
              <StatusBadge status={String(h.network_status)} />
            </div>
            <p className="mt-1 text-[11px] text-brand-muted">
              {String(h.city)} • {(h.specialities as string[])?.join(', ')}
            </p>
          </div>
        ))}
      </div>
    );
  }

  if (message.responseType === 'claim_status') {
    return (
      <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-bold text-brand-navy">
            <FileCheck2 className="h-4 w-4 text-brand-blue" />
            {String(data.claim_number)}
          </span>
          <StatusBadge status={String(data.status)} />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div>
            <p className="text-[11px] text-brand-muted">Hospital</p>
            <p className="font-semibold text-brand-text truncate">{String(data.hospital_name)}</p>
          </div>
          <div>
            <p className="text-[11px] text-brand-muted">Claim Amount</p>
            <p className="font-bold text-brand-text">{formatINR(Number(data.claim_amount || 0))}</p>
          </div>
        </div>
        {Boolean(data.remarks) && (
          <p className="mt-2 rounded-lg bg-white p-2 text-[11px] text-brand-muted border border-slate-200">
            {String(data.remarks)}
          </p>
        )}
      </div>
    );
  }

  if (message.responseType === 'verification_results') {
    const rows = (data.rows as Array<Record<string, unknown>>) ?? [];
    return (
      <div className="mt-2.5 rounded-xl border border-teal-200 bg-white p-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-bold text-brand-navy">
            Batch {String(data.request_id)} Summary
          </span>
          <div className="flex gap-1.5 text-[10px] font-semibold">
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700">
              {String(data.verified_count)} Verified
            </span>
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-amber-800">
              {String(data.additional_info_count)} Info Req
            </span>
            <span className="rounded-full bg-red-50 px-2 py-0.5 text-red-700">
              {String(data.ineligible_count)} Ineligible
            </span>
          </div>
        </div>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-[11px]">
            <thead className="border-b text-brand-muted">
              <tr>
                <th className="py-1 pr-2">Patient</th>
                <th className="py-1 pr-2">Policy</th>
                <th className="py-1">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={String(r.patient_id)}>
                  <td className="py-1.5 pr-2 font-medium">{String(r.patient_name)}</td>
                  <td className="py-1.5 pr-2 font-mono">{String(r.policy_number)}</td>
                  <td className="py-1.5">
                    <StatusBadge status={String(r.status)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (message.responseType === 'application_status') {
    return (
      <div className="mt-2.5 rounded-xl border border-blue-200 bg-blue-50/30 p-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-bold text-brand-navy">{String(data.reference_number)}</span>
          <StatusBadge status={String(data.status)} />
        </div>
        <p className="mt-1 font-medium text-brand-text">{String(data.plan_name)}</p>
        <p className="mt-0.5 text-[11px] text-brand-muted">
          Coverage: {formatINR(Number(data.coverage_amount || 0))} • Submitted {formatDate(String(data.submitted_date))}
        </p>
      </div>
    );
  }

  if (message.responseType === 'confirmation_required') {
    if (message.confirmedState === 'confirmed') {
      return (
        <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Request submitted to the shared mock workflow (Demo Mode).
        </div>
      );
    }
    if (message.confirmedState === 'cancelled') {
      return (
        <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-brand-muted">
          <XCircle className="h-4 w-4 shrink-0" />
          Action cancelled. No submission was made.
        </div>
      );
    }
    return (
      <div className="mt-2.5 rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 text-xs">
        <p className="flex items-center gap-1.5 font-bold text-amber-900">
          <AlertCircle className="h-4 w-4 text-status-warning" />
          {String(data.title || 'Confirm Action')}
        </p>
        <div className="mt-2 space-y-1 text-[11px] text-brand-text">
          {Boolean(data.patient_id) && (
            <p>Patient: <strong>{String(data.patient_name)} ({String(data.patient_id)})</strong></p>
          )}
          <p>Policy: <strong>{String(data.policy_number)}</strong> ({String(data.claim_type)})</p>
          <p>Hospital: <strong>{String(data.hospital_name)}</strong></p>
          <p>Estimated Amount: <strong>{formatINR(Number(data.estimated_amount || 0))}</strong></p>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {(message.actions ?? []).map((action) => (
            <Button
              key={action.label}
              size="sm"
              variant={
                action.type === 'confirm'
                  ? 'teal'
                  : action.type === 'cancel'
                    ? 'outline'
                    : 'default'
              }
              onClick={() => onAction(action, message.id)}
            >
              {action.label}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return null;
};
