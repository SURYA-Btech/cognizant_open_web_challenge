export interface ClaimFlowStep {
  step: number;
  title: string;
  description: string;
  timeline?: string;
}

export interface ClaimChecklistItem {
  id: string;
  label: string;
  required: boolean;
  hint: string;
}

export const CASHLESS_STEPS: ClaimFlowStep[] = [
  {
    step: 1,
    title: 'Choose a Network Hospital',
    description:
      'Confirm that the hospital is inside your insurer’s cashless network and visit the TPA / Insurance Help Desk upon admission (or 48 hours before planned surgery).',
    timeline: 'Before / At Admission',
  },
  {
    step: 2,
    title: 'Submit Pre-Authorization Request',
    description:
      'Present your E-Health Card, photo ID, and treating doctor’s admission advice. The hospital TPA desk sends the pre-auth form and cost estimate to the insurer.',
    timeline: 'Within 24 hrs (Emergency)',
  },
  {
    step: 3,
    title: 'Insurer Review & Approval Letter',
    description:
      'The insurer reviews medical necessity, policy limits, and waiting periods, issuing an initial approval amount or requesting additional clinical records.',
    timeline: 'Typically 2–6 hrs',
  },
  {
    step: 4,
    title: 'Final Bill Settlement at Discharge',
    description:
      'On discharge, the hospital submits the final itemized bill and summary. You only pay non-payable consumables, deductibles, or co-pay amounts as applicable.',
    timeline: 'At Discharge',
  },
];

export const CASHLESS_CHECKLIST: ClaimChecklistItem[] = [
  { id: 'c1', label: 'Health Insurance E-Card or Policy Number', required: true, hint: 'Digital PDF or physical card' },
  { id: 'c2', label: 'Government-Issued Photo ID of Patient', required: true, hint: 'Aadhaar, PAN, Passport, or Driving License' },
  { id: 'c3', label: 'Treating Doctor’s Admission Advice & Notes', required: true, hint: 'Diagnosis & proposed line of treatment' },
  { id: 'c4', label: 'Initial Diagnostic / Lab Reports', required: true, hint: 'Blood panels, X-ray, MRI, CT, or ECG' },
  { id: 'c5', label: 'Estimated Treatment Cost Sheet', required: true, hint: 'Signed by hospital billing / TPA desk' },
  { id: 'c6', label: 'Previous Policy Copies (if applicable)', required: false, hint: 'Helpful when verifying PED waiting period continuity' },
];

export const REIMBURSEMENT_STEPS: ClaimFlowStep[] = [
  {
    step: 1,
    title: 'Intimate the Insurer',
    description:
      'Notify your insurer within 24–48 hours of emergency admission (or prior to planned hospitalization) via app, email, or helpline to obtain a claim reference number.',
    timeline: 'Within 24–48 hrs',
  },
  {
    step: 2,
    title: 'Pay Bills & Collect Original Records',
    description:
      'Keep every original stamped hospital bill, payment receipt, pharmacy invoice, diagnostic report, and doctor prescription safely organized.',
    timeline: 'During & At Discharge',
  },
  {
    step: 3,
    title: 'Submit Claim Form & Documents',
    description:
      'Complete Parts A & B of the reimbursement claim form (with hospital seal), attach bank details (cancelled cheque/NEFT), and submit within 15–30 days of discharge.',
    timeline: 'Within 15–30 days',
  },
  {
    step: 4,
    title: 'Verification & Bank Transfer',
    description:
      'The insurer verifies eligibility and admissible line items, sends any query if clarification is needed, and transfers the approved amount to your registered bank account.',
    timeline: 'Typically 7–21 business days',
  },
];

export const REIMBURSEMENT_CHECKLIST: ClaimChecklistItem[] = [
  { id: 'r1', label: 'Signed Reimbursement Claim Form (Part A & B)', required: true, hint: 'Part B must be stamped & signed by hospital' },
  { id: 'r2', label: 'Original Discharge Summary', required: true, hint: 'Including admission date, diagnosis & treatment course' },
  { id: 'r3', label: 'Original Final Hospital Bill & Itemized Breakup', required: true, hint: 'Stamped by hospital accounts department' },
  { id: 'r4', label: 'Original Payment Receipts', required: true, hint: 'Numbered receipts matching bill totals' },
  { id: 'r5', label: 'Pharmacy Bills & Doctor Prescriptions', required: true, hint: 'Batch numbers and matching prescriptions required' },
  { id: 'r6', label: 'Diagnostic Test Reports & Invoices', required: true, hint: 'Pathology, radiology, and imaging films/reports' },
  { id: 'r7', label: 'Cancelled Cheque / Bank Passbook Copy', required: true, hint: 'Shows account holder name, account no. & IFSC' },
  { id: 'r8', label: 'Pre/Post-Hospitalization Bills (if claiming)', required: false, hint: 'Keep within policy window (e.g., 60/90 days)' },
];

export const ACCIDENT_GUIDANCE = {
  immediateSteps: [
    {
      title: 'Prioritize Emergency Medical Care First',
      description:
        'Seek immediate stabilization at the nearest emergency department. Do not delay urgent care waiting for insurer pre-authorization.',
    },
    {
      title: 'Inform the Hospital Desk of Insurance Coverage',
      description:
        'Provide your health policy or personal accident policy number to the admission desk so cashless or emergency intimation starts within 24 hours.',
    },
    {
      title: 'Document Accident Details & MLC/FIR if Applicable',
      description:
        'For road traffic accidents or third-party incidents, obtain the Medico-Legal Certificate (MLC) or police FIR copy — insurers routinely ask for these records.',
    },
    {
      title: 'Preserve All Prescriptions, Scans & Receipts',
      description:
        'Keep original ER notes, imaging reports (X-ray/CT/MRI), implant stickers/invoices (for orthopedic trauma), and discharge summaries.',
    },
  ],
  coverageNotes: [
    'Most health insurance plans waive the 30-day initial waiting period for genuine accidental hospitalizations (Day-1 coverage).',
    'Standalone Personal Accident policies may also provide lump-sum payouts for Permanent Total Disability, Partial Disability, or Accidental Death.',
    'Ambulance transport charges are commonly reimbursable up to the policy’s specified cap.',
    'Claims arising from unlawful acts, self-inflicted harm, or intoxication are generally excluded under standard policy terms.',
  ],
  checklist: [
    'Emergency Room (ER) triage & admission summary',
    'Medico-Legal Certificate (MLC) / FIR copy (for road or third-party accidents)',
    'Policy E-Card & government-issued Photo ID',
    'Imaging reports (X-ray, CT scan, MRI) & diagnostic invoices',
    'Surgical notes & orthopedic implant invoice/stickers (if used)',
    'Itemized hospital bill, receipts & discharge summary',
  ],
};
