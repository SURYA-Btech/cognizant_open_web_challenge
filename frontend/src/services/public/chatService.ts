import { API_CONFIG } from '@/utils/constants';
import { apiClient, delay } from '@/services/api/client';
import { formatINR } from '@/utils/currency';
import { SAMPLE_POLICIES } from './publicPlansData';
import { calculateEstimateSync } from './premiumEstimatorService';
import {
  ACCIDENT_GUIDANCE,
  CASHLESS_CHECKLIST,
  CASHLESS_STEPS,
  REIMBURSEMENT_CHECKLIST,
  REIMBURSEMENT_STEPS,
} from './claimsGuidanceService';
import { SAMPLE_EXTRACTED_POLICY } from './documentService';
import type {
  AgentTraceStep,
  PublicChatRequest,
  PublicChatResponse,
  ResponseBlock,
} from './types';

function makeTrace(
  steps: Array<{
    agentId: AgentTraceStep['agentId'];
    agentName: string;
    task: string;
    handoffTo?: string;
    summary: string;
    durationMs: number;
  }>,
): AgentTraceStep[] {
  return steps.map((s, idx) => ({
    id: `trace-${Date.now()}-${idx}`,
    ...s,
    status: 'completed',
  }));
}

function parseFamilySize(msg: string): number {
  const numMatch = msg.match(/family of (\d+)/i) || msg.match(/(\d+)\s*members?/i);
  if (numMatch) return Math.min(8, Math.max(2, Number(numMatch[1])));
  if (msg.includes('four')) return 4;
  if (msg.includes('three')) return 3;
  if (msg.includes('five')) return 5;
  if (msg.includes('couple') || msg.includes('two')) return 2;
  return 4;
}

function parseAge(msg: string, fallback = 34): number {
  const ageMatch = msg.match(/\b(?:age|aged)\s*(\d{2})\b/i) || msg.match(/\b(\d{2})\s*(?:yr|year|years)\b/i);
  if (ageMatch) return Math.min(80, Math.max(18, Number(ageMatch[1])));
  return fallback;
}

function parseSumInsured(msg: string, fallback = 1000000): number {
  const lakhMatch = msg.match(/(\d+)\s*(?:l|lakh|lakhs)\b/i);
  if (lakhMatch) {
    const val = Number(lakhMatch[1]) * 100000;
    if (val >= 300000 && val <= 5000000) return val;
  }
  return fallback;
}

function buildCombinedPlanAndPremiumResponse(req: PublicChatRequest): PublicChatResponse {
  const msg = req.message.toLowerCase();
  const members = parseFamilySize(msg);
  const age = parseAge(msg, 36);
  const sumInsured = parseSumInsured(msg, 1000000);
  const isFamily = msg.includes('family') || msg.includes('wife') || msg.includes('spouse') || msg.includes('child') || members >= 2;
  const isSenior = msg.includes('senior') || msg.includes('parent') || msg.includes('mother') || msg.includes('father') || age >= 60;

  const recommended = isSenior
    ? [SAMPLE_POLICIES[4], SAMPLE_POLICIES[0]]
    : isFamily
      ? [SAMPLE_POLICIES[0], SAMPLE_POLICIES[1]]
      : [SAMPLE_POLICIES[2], SAMPLE_POLICIES[3]];

  const estimate = calculateEstimateSync({
    age: isSenior ? Math.max(age, 62) : age,
    planType: isFamily && !isSenior ? 'family' : 'individual',
    memberCount: isFamily && !isSenior ? members : 1,
    sumInsured,
    durationYears: 1,
    cityTier: 'metro',
    includeCriticalIllness: false,
    includeAccidentCover: false,
    includeOpdPack: false,
    deductible: 0,
  });

  const blocks: ResponseBlock[] = [
    {
      type: 'heading',
      text: isSenior
        ? 'Recommended Senior Citizen Health Plans & Estimate'
        : isFamily
          ? `Recommended Family Floater Options (Family of ${members})`
          : 'Recommended Individual Health Insurance Options',
    },
    {
      type: 'paragraph',
      text: 'Our Coordinator Agent worked with the Insurance Policy Agent and Premium Calculation Agent to shortlist suitable demonstration plans and compute an illustrative premium estimate.',
    },
    {
      type: 'policy_cards',
      title: 'Suggested Sample Plans (Demo Data)',
      cards: recommended.map((p) => ({
        id: p.id,
        insurer: p.insurer,
        name: p.name,
        sumInsured: p.defaultSumInsured,
        estimatedPremium: p.baseAnnualPremium,
        waitingPeriod: p.pedWaitingPeriod + ' PED',
        highlights: p.keyBenefits.slice(0, 3),
        exclusions: p.exclusions.slice(0, 2),
      })),
    },
    {
      type: 'premium_breakdown',
      data: estimate,
    },
    {
      type: 'comparison_table',
      title: 'Quick Side-by-Side Comparison',
      table: {
        headers: ['Feature', recommended[0].name, recommended[1].name],
        rows: [
          { feature: 'Room Rent Limit', values: [recommended[0].roomRentLimit, recommended[1].roomRentLimit], highlight: true },
          { feature: 'PED Waiting Period', values: [recommended[0].pedWaitingPeriod, recommended[1].pedWaitingPeriod], highlight: true },
          { feature: 'Co-Payment', values: [recommended[0].copay, recommended[1].copay] },
          { feature: 'No-Claim Bonus', values: [recommended[0].noClaimBonus, recommended[1].noClaimBonus], highlight: true },
        ],
      },
    },
    {
      type: 'warning',
      title: 'Important Note',
      text: 'Plans and premiums displayed above are clearly labeled demonstration estimates for educational comparison — not official insurer quotations.',
    },
  ];

  return {
    conversationId: req.conversationId,
    primaryAgentId: 'coordinator',
    primaryAgentName: 'Coordinator Agent',
    summaryText: `Coordinated 3 agents to recommend plans for ${isFamily ? `a family of ${members}` : 'your profile'} and estimate premiums.`,
    blocks,
    trace: makeTrace([
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Analyzed user intent and detected multi-agent requirement (plan discovery + cost estimation).',
        handoffTo: 'Insurance Policy Agent',
        summary: `Extracted profile: ${isSenior ? 'Senior' : isFamily ? `Family (${members})` : 'Individual'}, age ~${age}, target cover ${formatINR(sumInsured, true)}.`,
        durationMs: 140,
      },
      {
        agentId: 'policy',
        agentName: 'Insurance Policy Agent',
        task: 'Filtered demonstration catalog for eligible policies and benefits.',
        handoffTo: 'Premium Calculation Agent',
        summary: `Shortlisted ${recommended.map((r) => r.name).join(' and ')}.`,
        durationMs: 280,
      },
      {
        agentId: 'premium',
        agentName: 'Premium Calculation Agent',
        task: 'Calculated deterministic illustrative premium breakdown including age, members, and GST.',
        handoffTo: 'Policy Comparison Agent',
        summary: `Estimated total: ${formatINR(estimate.totalEstimated)}/year (illustrative).`,
        durationMs: 210,
      },
      {
        agentId: 'comparison',
        agentName: 'Policy Comparison Agent',
        task: 'Compiled side-by-side differences in room rent, PED waiting period, and NCB.',
        handoffTo: 'Coordinator Agent',
        summary: 'Generated comparative matrix highlighting key differences.',
        durationMs: 170,
      },
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Merged structured outputs into one easy-to-read response.',
        summary: 'Response delivered with follow-up options.',
        durationMs: 110,
      },
    ]),
    followUpSuggestions: [
      'Compare Family Shield Plus vs Prime Restore Max',
      'What waiting periods apply to these plans?',
      'How do cashless claims work with these policies?',
      'Lower the premium with a voluntary deductible',
    ],
    isSimulated: true,
    timestamp: new Date().toISOString(),
  };
}

function buildPremiumOnlyResponse(req: PublicChatRequest): PublicChatResponse {
  const msg = req.message.toLowerCase();
  const isFamily = msg.includes('family') || msg.includes('couple') || msg.includes('members');
  const members = isFamily ? parseFamilySize(msg) : 1;
  const age = parseAge(msg, 32);
  const sumInsured = parseSumInsured(msg, 1000000);
  const durationYears: 1 | 2 | 3 = msg.includes('3 year') || msg.includes('three year')
    ? 3
    : msg.includes('2 year') || msg.includes('two year')
      ? 2
      : 1;
  const deductible: 0 | 10000 | 25000 = msg.includes('deductible') ? 25000 : 0;

  const estimate = calculateEstimateSync({
    age,
    planType: isFamily ? 'family' : 'individual',
    memberCount: members,
    sumInsured,
    durationYears,
    cityTier: 'metro',
    includeCriticalIllness: msg.includes('critical'),
    includeAccidentCover: msg.includes('accident'),
    includeOpdPack: msg.includes('opd'),
    deductible,
  });

  return {
    conversationId: req.conversationId,
    primaryAgentId: 'premium',
    primaryAgentName: 'Premium Calculation Agent',
    summaryText: `Estimated ${formatINR(estimate.totalEstimated)} (${durationYears} yr) for ${estimate.membersLabel}.`,
    blocks: [
      { type: 'heading', text: 'Estimated Health Insurance Premium Breakdown' },
      {
        type: 'paragraph',
        text: `Here is a deterministic estimate calculated for **${estimate.membersLabel}** with **${formatINR(sumInsured, true)}** sum insured over **${durationYears} year${durationYears > 1 ? 's' : ''}**.`,
      },
      { type: 'premium_breakdown', data: estimate },
      {
        type: 'bullets',
        title: 'Key Factors Affecting This Estimate',
        items: estimate.factors,
      },
      {
        type: 'warning',
        title: 'Estimate Disclaimer',
        text: 'This calculation is an illustrative demo estimate. Official pricing requires underwriting review by the insurer.',
      },
    ],
    trace: makeTrace([
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Recognized premium calculation request and extracted input parameters.',
        handoffTo: 'Premium Calculation Agent',
        summary: `Params: Age ${age}, ${isFamily ? `Family (${members})` : 'Individual'}, ${formatINR(sumInsured, true)}, ${durationYears} yr.`,
        durationMs: 120,
      },
      {
        agentId: 'premium',
        agentName: 'Premium Calculation Agent',
        task: 'Executed deterministic pricing formula (never guessed by LLM).',
        handoffTo: 'Coordinator Agent',
        summary: `Calculated subtotal ${formatINR(estimate.subtotal)} + GST ${formatINR(estimate.gst)}.`,
        durationMs: 240,
      },
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Formatted itemized breakdown and pricing explanation.',
        summary: 'Ready for display.',
        durationMs: 85,
      },
    ]),
    followUpSuggestions: [
      'Recalculate for a 3-year tenure with discount',
      'What happens if I add a ₹25,000 deductible?',
      'Suggest plans matching this budget',
      'Explain how age affects health insurance premiums',
    ],
    isSimulated: true,
    timestamp: new Date().toISOString(),
  };
}

function buildComparisonResponse(req: PublicChatRequest): PublicChatResponse {
  const [p1, p2, p3] = [SAMPLE_POLICIES[0], SAMPLE_POLICIES[1], SAMPLE_POLICIES[3]];
  const selected = req.context?.policyIds?.length
    ? SAMPLE_POLICIES.filter((p) => req.context!.policyIds!.includes(p.id))
    : [p1, p2, p3];
  const plans = selected.length >= 2 ? selected : [p1, p2];

  return {
    conversationId: req.conversationId,
    primaryAgentId: 'comparison',
    primaryAgentName: 'Policy Comparison Agent',
    summaryText: `Compared ${plans.map((p) => p.name).join(' vs ')}.`,
    blocks: [
      { type: 'heading', text: 'Side-by-Side Policy Comparison' },
      {
        type: 'paragraph',
        text: 'Below is a structured comparison of the selected demonstration plans, highlighting the clauses that matter most at claim time.',
      },
      {
        type: 'comparison_table',
        title: `Comparing ${plans.length} Health Insurance Plans`,
        table: {
          headers: ['Feature', ...plans.map((p) => p.name)],
          rows: [
            { feature: 'Insurer', values: plans.map((p) => p.insurer) },
            { feature: 'Est. Annual Premium', values: plans.map((p) => formatINR(p.baseAnnualPremium)), highlight: true },
            { feature: 'Default Sum Insured', values: plans.map((p) => formatINR(p.defaultSumInsured, true)), highlight: true },
            { feature: 'Room Rent Limit', values: plans.map((p) => p.roomRentLimit), highlight: true },
            { feature: 'PED Waiting Period', values: plans.map((p) => p.pedWaitingPeriod), highlight: true },
            { feature: 'Co-Payment', values: plans.map((p) => p.copay) },
            { feature: 'Deductible', values: plans.map((p) => p.deductible) },
            { feature: 'No-Claim Bonus', values: plans.map((p) => p.noClaimBonus), highlight: true },
          ],
        },
      },
      {
        type: 'bullets',
        title: 'Quick Takeaway',
        items: [
          `**${plans[0].name}** offers balanced all-round value with predictable renewal terms.`,
          plans[1] ? `**${plans[1].name}** stands out if you want broader room category freedom and faster PED eligibility.` : 'Review waiting periods and room rent limits carefully before deciding.',
          'Always verify exclusions, sub-limits, and network hospitals near your home before purchasing.',
        ],
      },
      {
        type: 'warning',
        title: 'Demonstration Data',
        text: 'Policy features shown here are sample records for educational comparison. Please verify official policy wordings directly with licensed insurers.',
      },
    ],
    trace: makeTrace([
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Detected comparison intent and selected target plans.',
        handoffTo: 'Policy Comparison Agent',
        summary: `Queued ${plans.length} plans for side-by-side analysis.`,
        durationMs: 130,
      },
      {
        agentId: 'comparison',
        agentName: 'Policy Comparison Agent',
        task: 'Normalized room rent caps, waiting periods, co-pay, and exclusions.',
        handoffTo: 'Coverage Explanation Agent',
        summary: 'Flagged key differences affecting out-of-pocket costs.',
        durationMs: 260,
      },
      {
        agentId: 'coverage',
        agentName: 'Coverage Explanation Agent',
        task: 'Added plain-language takeaways to help interpret trade-offs.',
        handoffTo: 'Coordinator Agent',
        summary: 'Summarized buyer considerations.',
        durationMs: 150,
      },
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Delivered unified comparison table.',
        summary: 'Complete.',
        durationMs: 90,
      },
    ]),
    followUpSuggestions: [
      'Which plan is better for a family of 4?',
      'Explain room rent limits in simple words',
      'What is the difference between co-pay and deductible?',
      'Calculate estimated premium for Family Shield Plus',
    ],
    isSimulated: true,
    timestamp: new Date().toISOString(),
  };
}

function buildExistingPolicyResponse(req: PublicChatRequest): PublicChatResponse {
  const sample = SAMPLE_EXTRACTED_POLICY;
  const uploadedText = req.attachmentName
    ? `I noticed you attached **${req.attachmentName}**. In Demo Mode, files stay locally in your browser — below is a realistic sample policy breakdown illustrating how our Coverage & Policy agents parse uploaded documents.`
    : 'Here is a sample existing policy breakdown illustrating how MediSure AI extracts validity, coverage, waiting periods, and exclusions into simple language.';

  return {
    conversationId: req.conversationId,
    primaryAgentId: 'policy',
    primaryAgentName: 'Insurance Policy Agent',
    summaryText: `Explained policy ${sample.policyNumber} (${sample.planName}) — status, limits, waiting periods, and exclusions.`,
    blocks: [
      { type: 'heading', text: `Existing Policy Summary — ${sample.planName}` },
      { type: 'paragraph', text: uploadedText },
      {
        type: 'policy_cards',
        title: 'Extracted Policy Snapshot (Demo Data)',
        cards: [
          {
            id: 'extracted-demo',
            insurer: sample.insurer,
            name: `${sample.planName} (${sample.policyNumber})`,
            sumInsured: sample.sumInsured,
            estimatedPremium: sample.remainingBalance,
            waitingPeriod: `Valid till ${sample.validUntil}`,
            highlights: [
              `Status: ${sample.status} • Remaining balance: ${formatINR(sample.remainingBalance)}`,
              `Room Limit: ${sample.roomRentLimit}`,
              `Co-pay: ${sample.copay} • Deductible: ${sample.deductible}`,
            ],
            exclusions: sample.keyExclusions.slice(0, 2),
          },
        ],
      },
      {
        type: 'bullets',
        title: 'Waiting Period Status',
        items: sample.waitingPeriods.map((w) => `**${w.category}** — ${w.duration} (*${w.status}*)`),
      },
      {
        type: 'bullets',
        title: 'Key Exclusions to Keep in Mind',
        items: sample.keyExclusions,
      },
      {
        type: 'warning',
        title: 'Sample Extraction Notice',
        text: 'Do not upload sensitive real medical records in Demo Mode. Live PDF OCR extraction runs on the Python backend once connected.',
      },
    ],
    trace: makeTrace([
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: req.attachmentName ? 'Detected attached policy document for analysis.' : 'Detected existing policy explanation request.',
        handoffTo: 'Insurance Policy Agent',
        summary: req.attachmentName ? `Attachment metadata: ${req.attachmentName}` : 'Using demonstration policy snapshot.',
        durationMs: 140,
      },
      {
        agentId: 'policy',
        agentName: 'Insurance Policy Agent',
        task: 'Retrieved policy validity, sum insured balance, and member roster.',
        handoffTo: 'Coverage Explanation Agent',
        summary: `Policy ${sample.policyNumber} active until ${sample.validUntil}.`,
        durationMs: 260,
      },
      {
        agentId: 'coverage',
        agentName: 'Coverage Explanation Agent',
        task: 'Translated waiting periods, room limits, and exclusions into simple bullet points.',
        handoffTo: 'Coordinator Agent',
        summary: 'Highlighted 3 waiting periods and 4 exclusions.',
        durationMs: 190,
      },
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Assembled structured explanation.',
        summary: 'Complete.',
        durationMs: 80,
      },
    ]),
    followUpSuggestions: [
      'Are day-care procedures covered under this policy?',
      'How do I file a cashless claim with this policy?',
      'Explain the 36-month PED waiting period',
      'What happens if my sum insured runs out?',
    ],
    isSimulated: true,
    timestamp: new Date().toISOString(),
  };
}

function buildClaimsResponse(req: PublicChatRequest): PublicChatResponse {
  const msg = req.message.toLowerCase();
  const isReimbursement = msg.includes('reimburse');
  const isCashless = msg.includes('cashless') || msg.includes('pre-auth') || !isReimbursement;

  const steps = isCashless ? CASHLESS_STEPS : REIMBURSEMENT_STEPS;
  const checklist = isCashless ? CASHLESS_CHECKLIST : REIMBURSEMENT_CHECKLIST;

  return {
    conversationId: req.conversationId,
    primaryAgentId: 'claims',
    primaryAgentName: 'Claims Assistance Agent',
    summaryText: `Provided step-by-step ${isCashless ? 'cashless' : 'reimbursement'} claim guide and checklist.`,
    blocks: [
      {
        type: 'heading',
        text: isCashless
          ? 'Cashless Health Insurance Claim Guide'
          : 'Reimbursement Health Insurance Claim Guide',
      },
      {
        type: 'paragraph',
        text: isCashless
          ? 'In a **cashless claim**, your insurer settles eligible hospital bills directly with the network hospital so you don’t have to pay the full amount out of pocket.'
          : 'In a **reimbursement claim**, you settle the hospital bill first and then submit original documents to your insurer for repayment of eligible expenses.',
      },
      {
        type: 'steps',
        title: `Step-by-Step ${isCashless ? 'Cashless' : 'Reimbursement'} Process`,
        items: steps.map((s) => ({
          title: `${s.title}${s.timeline ? ` (${s.timeline})` : ''}`,
          description: s.description,
        })),
      },
      {
        type: 'checklist',
        data: {
          title: `${isCashless ? 'Cashless Pre-Auth' : 'Reimbursement'} Document Checklist`,
          items: checklist.map((c) => `${c.label}${c.required ? ' (Required)' : ' (Optional)'} — ${c.hint}`),
          note: 'Always keep digital scans of all submitted bills and receipts for your records.',
        },
      },
      {
        type: 'warning',
        title: 'Claim Approval Disclaimer',
        text: 'Final claim admissibility, approval amounts, and settlement timelines are determined solely by your insurance provider based on policy terms.',
      },
    ],
    trace: makeTrace([
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: `Identified ${isCashless ? 'cashless' : 'reimbursement'} claim assistance request.`,
        handoffTo: 'Claims Assistance Agent',
        summary: 'Routing to claims specialist.',
        durationMs: 110,
      },
      {
        agentId: 'claims',
        agentName: 'Claims Assistance Agent',
        task: 'Compiled claim workflow steps, timelines, and mandatory document checklist.',
        handoffTo: 'Coordinator Agent',
        summary: `Prepared ${steps.length} steps and ${checklist.length} checklist items.`,
        durationMs: 250,
      },
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Verified disclaimers and delivered structured claim guide.',
        summary: 'Complete.',
        durationMs: 85,
      },
    ]),
    followUpSuggestions: isCashless
      ? [
          'How do reimbursement claims work instead?',
          'What documents are needed for accident claims?',
          'What expenses are usually NOT paid in cashless claims?',
        ]
      : [
          'Explain the cashless claim process',
          'How long does reimbursement approval usually take?',
          'Can I claim pre- and post-hospitalization bills?',
        ],
    isSimulated: true,
    timestamp: new Date().toISOString(),
  };
}

function buildAccidentResponse(req: PublicChatRequest): PublicChatResponse {
  return {
    conversationId: req.conversationId,
    primaryAgentId: 'claims',
    primaryAgentName: 'Claims Assistance Agent',
    summaryText: 'Emergency accident hospitalization steps, coverage rules, and documentation checklist.',
    blocks: [
      { type: 'heading', text: 'Accident Hospitalization & Insurance Guidance' },
      {
        type: 'paragraph',
        text: 'If you or someone with you has experienced an accident, **prioritize immediate emergency medical care first**. Most health insurance plans cover accidental injuries from **Day 1** without the standard 30-day waiting period.',
      },
      {
        type: 'steps',
        title: 'Immediate Action Steps',
        items: ACCIDENT_GUIDANCE.immediateSteps,
      },
      {
        type: 'bullets',
        title: 'How Accident Coverage Typically Works',
        items: ACCIDENT_GUIDANCE.coverageNotes,
      },
      {
        type: 'checklist',
        data: {
          title: 'Key Documents to Collect',
          items: ACCIDENT_GUIDANCE.checklist,
        },
      },
      {
        type: 'warning',
        title: 'Emergency Reminder',
        text: 'In life-threatening emergencies, call local emergency services immediately. Insurance claim approvals are always evaluated by your insurer.',
      },
    ],
    trace: makeTrace([
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Detected accident/emergency insurance guidance query.',
        handoffTo: 'Claims Assistance Agent',
        summary: 'Flagged high-clarity response structure.',
        durationMs: 95,
      },
      {
        agentId: 'claims',
        agentName: 'Claims Assistance Agent',
        task: 'Compiled emergency steps, MLC/FIR documentation, and Day-1 clause notes.',
        handoffTo: 'Coverage Explanation Agent',
        summary: 'Prepared emergency checklist.',
        durationMs: 210,
      },
      {
        agentId: 'coverage',
        agentName: 'Coverage Explanation Agent',
        task: 'Added standard accidental coverage vs exclusion rules.',
        handoffTo: 'Coordinator Agent',
        summary: 'Verified plain-language clarity.',
        durationMs: 140,
      },
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Formatted response cleanly.',
        summary: 'Complete.',
        durationMs: 80,
      },
    ]),
    followUpSuggestions: [
      'Explain cashless emergency hospitalization',
      'What is the difference between health and personal accident cover?',
      'Which documents are required if there is no FIR?',
    ],
    isSimulated: true,
    timestamp: new Date().toISOString(),
  };
}

function buildCoverageExplanationResponse(req: PublicChatRequest): PublicChatResponse {
  return {
    conversationId: req.conversationId,
    primaryAgentId: 'coverage',
    primaryAgentName: 'Coverage Explanation Agent',
    summaryText: 'Plain-language guide to key health insurance coverage terms and exclusions.',
    blocks: [
      { type: 'heading', text: 'Understanding Health Insurance Coverage Terms' },
      {
        type: 'paragraph',
        text: 'Health insurance documents use specialized clauses that directly impact how much your insurer pays during a hospital stay. Here is a clear, jargon-free summary:',
      },
      {
        type: 'bullets',
        title: 'Essential Policy Concepts',
        items: [
          '**Waiting Period:** The time you must wait after buying a policy before certain illnesses become claimable (usually 30 days initial, 24 months specified illnesses, 24–36 months for pre-existing diseases). Accidental injuries are usually covered from Day 1.',
          '**Co-Payment (Co-Pay):** A fixed percentage of every admissible claim that you agree to pay yourself (e.g., 10% co-pay means you pay ₹10,000 on a ₹1,00,000 eligible bill).',
          '**Deductible:** A fixed rupee amount you pay out of pocket before the insurer begins paying eligible expenses.',
          '**Room Rent Limit:** A cap on daily room charges. Exceeding it can trigger proportionate deductions across doctor fees and surgical bills.',
          '**Exclusions:** Treatments not covered under the policy, such as cosmetic surgery, unproven therapies, or routine OPD/dental (unless riders apply).',
        ],
      },
      {
        type: 'warning',
        title: 'Always Check Your Policy Schedule',
        text: 'Exact waiting periods, sub-limits, and exclusions vary by insurer and plan version. Review your policy wording carefully before hospitalization.',
      },
    ],
    trace: makeTrace([
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Identified insurance terminology & coverage explanation request.',
        handoffTo: 'Coverage Explanation Agent',
        summary: 'Routing to coverage specialist.',
        durationMs: 110,
      },
      {
        agentId: 'coverage',
        agentName: 'Coverage Explanation Agent',
        task: 'Translated policy clauses (waiting period, co-pay, deductible, room cap, exclusions) into simple language.',
        handoffTo: 'Coordinator Agent',
        summary: 'Structured 5 core explanations with examples.',
        durationMs: 230,
      },
      {
        agentId: 'coordinator',
        agentName: 'Coordinator Agent',
        task: 'Delivered easy-to-read guide.',
        summary: 'Complete.',
        durationMs: 75,
      },
    ]),
    followUpSuggestions: [
      'Compare plans with 0% co-pay and no room rent limit',
      'Explain my existing policy in simple language',
      'How can a deductible reduce my premium?',
      'What happens after a pre-existing waiting period ends?',
    ],
    isSimulated: true,
    timestamp: new Date().toISOString(),
  };
}

export const chatService = {
  async sendMessage(request: PublicChatRequest): Promise<PublicChatResponse> {
    if (!API_CONFIG.useMocks) {
      const { data } = await apiClient.post<PublicChatResponse>('/assistant/chat', request);
      return data;
    }

    await delay(1050);
    const msg = request.message.toLowerCase();

    if (msg.includes('error test') || msg.includes('simulate error')) {
      throw new Error('Unable to reach the AI coordinator right now. Please try again.');
    }

    // Uploaded document or explicit existing policy explanation
    if (
      request.attachmentName ||
      msg.includes('existing policy') ||
      msg.includes('my policy') ||
      msg.includes('explain my') ||
      msg.includes('policy validity') ||
      msg.includes('extracted')
    ) {
      return buildExistingPolicyResponse(request);
    }

    // Accident assistance
    if (msg.includes('accident') || msg.includes('emergency') || msg.includes('trauma') || msg.includes('injury')) {
      return buildAccidentResponse(request);
    }

    // Claims guidance (cashless or reimbursement)
    if (msg.includes('claim') || msg.includes('cashless') || msg.includes('reimburse') || msg.includes('pre-auth')) {
      return buildClaimsResponse(request);
    }

    // Pure policy comparison
    if (msg.includes('compare') || msg.includes('difference between') || msg.includes(' vs ')) {
      return buildComparisonResponse(request);
    }

    // Multi-agent collaboration: suggest plans + calculate premium
    if (
      (msg.includes('suggest') || msg.includes('explore') || msg.includes('recommend') || msg.includes('new insurance') || msg.includes('best plan') || msg.includes('health insurance plan')) &&
      (msg.includes('premium') || msg.includes('calculate') || msg.includes('cost') || msg.includes('family') || msg.includes('senior'))
    ) {
      return buildCombinedPlanAndPremiumResponse(request);
    }

    // Pure premium calculation
    if (msg.includes('premium') || msg.includes('calculate') || msg.includes('quote') || msg.includes('how much') || msg.includes('deductible')) {
      return buildPremiumOnlyResponse(request);
    }

    // New plan exploration
    if (msg.includes('plan') || msg.includes('explore') || msg.includes('buy') || msg.includes('suggest') || msg.includes('enroll')) {
      return buildCombinedPlanAndPremiumResponse(request);
    }

    // Coverage terms / exclusions / waiting periods
    if (
      msg.includes('coverage') ||
      msg.includes('exclusion') ||
      msg.includes('waiting period') ||
      msg.includes('co-pay') ||
      msg.includes('copay') ||
      msg.includes('pre-existing') ||
      msg.includes('ped') ||
      msg.includes('room rent') ||
      msg.includes('meaning') ||
      msg.includes('explain')
    ) {
      return buildCoverageExplanationResponse(request);
    }

    // Helpful guided welcome response
    return {
      conversationId: request.conversationId,
      primaryAgentId: 'coordinator',
      primaryAgentName: 'Coordinator Agent',
      summaryText: 'Ready to help with plans, premiums, comparisons, policy explanations, and claims.',
      blocks: [
        { type: 'heading', text: 'How MediSure AI Can Help You' },
        {
          type: 'paragraph',
          text: `I received your question: *"${request.message}"*. Our multi-agent team is ready to help with any health insurance topic — no login required.`,
        },
        {
          type: 'bullets',
          title: 'Try asking me about:',
          items: [
            '**New Health Insurance:** "Suggest a health insurance policy for a family of four and calculate the estimated premium."',
            '**Policy Comparison:** "Compare Family Shield Plus vs Prime Restore Max."',
            '**Coverage & Terms:** "Explain waiting periods, co-payments, and exclusions in simple words."',
            '**Existing Policies:** "Explain my existing insurance policy details and validity."',
            '**Claims & Accidents:** "Guide me through a cashless claim" or "What to do after an accident?"',
          ],
        },
      ],
      trace: makeTrace([
        {
          agentId: 'coordinator',
          agentName: 'Coordinator Agent',
          task: 'Evaluated general inquiry and prepared guided routing options.',
          summary: 'Suggested specialized agent pathways.',
          durationMs: 110,
        },
      ]),
      followUpSuggestions: [
        'Suggest a health insurance policy for a family of four and calculate the estimated premium.',
        'Compare different health insurance policies',
        'Help me understand my insurance coverage',
        'Guide me through a health insurance claim',
      ],
      isSimulated: true,
      timestamp: new Date().toISOString(),
    };
  },
};
