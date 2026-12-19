# Agent-to-Agent (A2A) Communication Design

## Architecture Flow

```text
Hospital Nurse (NovaCare Hospital)
        │
        ▼
Hospital AI Agent
        │  Verification Request (REST API)
        ▼
Insurance AI Agent (MediSure AI)
        │  Policy Lookup / Limit Check / Fraud Check
        ▼
Insurance Policy Database
        │  Structured Verification Response
        ▼
Hospital AI Agent
        │
        ▼
Hospital Nurse (Structured Result Card + Action Buttons)
```

## Agent Responsibilities (7 Agents)

1. **Hospital AI Agent** — Lives inside the Hospital Workspace (System A). Receives nurse queries, attaches selected patient context (`PAT1001`, `POL1001`), sends structured requests to the backend API, and presents results to hospital staff.
2. **Insurance AI Agent** — Gateway orchestrator on the Insurance side (System B). Authenticates hospital requests, routes tasks across specialist insurance agents, and returns structured responses.
3. **Policy Verification Agent** — Checks patient identity, policy number, policy status, validity dates, total/used/remaining coverage, and cashless eligibility.
4. **Claim Processing Agent** — Prepares pre-authorization and claim submission packets and tracks settlement stages.
5. **Fraud Detection Agent** — Computes illustrative anomaly risk scores (e.g., bill exceeding remaining cover, tariff variance, duplicate lab codes) and flags cases for human investigation.
6. **Document Analysis Agent** — Tracks required document completeness and metadata (health card, photo ID, discharge summary, itemized bill).
7. **Recommendation Agent** — Summarizes operational next steps for nurses and insurance reviewers.

## Routine vs Manual Review Workflows

- **Routine Verification:** Runs automatically through the backend agents (`Policy Verification` on active policies returns `Completed` without blocking on a human employee).
- **Manual Review Required:** Triggered when a request exceeds remaining coverage, exceeds high-value thresholds, hits policy sub-limits (e.g., maternity), involves expired/unmatched policies, or triggers a Fraud Detection flag.
- **Human-in-the-Loop Guarantee:** AI agents **never** independently approve or reject real claims or cashless payouts. Final decisions belong to authorized insurance employees.

## Error Handling & Transparency

- Supported statuses: `Pending`, `Processing`, `Completed`, `Failed`, `Manual Review Required`, `Retry Required`.
- Only **operational events** and result summaries are exposed to the UI — never private LLM chain-of-thought reasoning or internal credentials.
- In Demo Mode, simulated agent events are explicitly labeled with **Demo Mode** badges.
