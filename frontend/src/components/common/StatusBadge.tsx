import React from 'react';
import { Badge } from '@/components/ui/badge';

const STATUS_VARIANT_MAP: Record<string, 'success' | 'warning' | 'error' | 'blue' | 'teal' | 'navy' | 'default'> = {
  Active: 'success',
  Verified: 'success',
  Approved: 'success',
  Authorized: 'success',
  'Settlement Completed': 'success',
  Operational: 'success',
  Success: 'success',
  Completed: 'success',
  Resolved: 'success',
  Eligible: 'success',
  Enrolled: 'success',
  Preferred: 'teal',
  'In-Network': 'blue',
  'Partially Approved': 'warning',
  'Partially Authorized': 'warning',
  'Expiring Soon': 'warning',
  'Pending Renewal': 'warning',
  'Under Review': 'blue',
  'In Progress': 'blue',
  Submitted: 'navy',
  'Assessment Completed': 'teal',
  'Additional Information Required': 'warning',
  'Additional Info Required': 'warning',
  Conditional: 'warning',
  Warning: 'warning',
  Degraded: 'warning',
  Escalated: 'warning',
  'Pending Addition': 'warning',
  'Awaiting Human Approval': 'warning',
  Processing: 'blue',
  Open: 'blue',
  Draft: 'default',
  Expired: 'error',
  Lapsed: 'error',
  Rejected: 'error',
  'Not Authorized': 'error',
  'Out of Network': 'error',
  Ineligible: 'error',
  Failed: 'error',
  Denied: 'error',
  Suspended: 'error',
  Flagged: 'warning',
  'Removal Requested': 'error',
  'Not Found': 'error',
  'Action Required': 'warning',
  Pending: 'warning',
  'Not Verified': 'default',
  'Manual Review Required': 'warning',
  'Policy Not Found': 'error',
  'Policy Expired': 'error',
  'Verification in Progress': 'blue',
  'Additional Documents Required': 'warning',
  'Retry Required': 'warning',
  Successful: 'success',
  'Claim Submitted': 'navy',
  'Pending Verification': 'warning',
  Settled: 'success',
  Admitted: 'teal',
  Discharged: 'default',
  Outpatient: 'blue',
  Emergency: 'error',
  High: 'error',
  Medium: 'warning',
  Low: 'blue',
  'Under Investigation': 'warning',
  Cleared: 'success',
  'Confirmed Risk': 'error',
};

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({
  status,
  className,
}) => {
  const variant = STATUS_VARIANT_MAP[status] ?? 'default';
  return (
    <Badge variant={variant} className={className}>
      <span
        className="h-1.5 w-1.5 rounded-full bg-current opacity-80"
        aria-hidden="true"
      />
      {status}
    </Badge>
  );
};
