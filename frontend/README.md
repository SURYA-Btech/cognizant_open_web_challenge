# MediSure AI — Connected Healthcare Insurance Frontend

**Title:** *Multi-Agent AI-Powered Health Insurance Communication and Claim Management System*

A responsive React + TypeScript frontend demonstrating **Agent-to-Agent (A2A) communication** between two independent business systems:

- **System A — NovaCare Hospital Workspace (`/hospital`)**: Patients, hospital bills, medical documents, insurance verification, bulk CSV verification, cashless requests, claims, Hospital AI Assistant (with patient context), and Agent Communication logs.
- **System B — MediSure AI Insurance Company Workspace (`/admin`)**: Customers, policies, incoming Hospital Requests queue (live sync with Hospital Workspace in Demo Mode), claims, claim review, fraud alerts, 7-agent Activity Center, Insurance AI Assistant, and analytics.
- **Optional Secondary Workspaces**: Customer Portal (`/customer`) and Corporate HR Portal (`/corporate`).

> **Demo Mode Notice:** Zero paid LLM APIs or API keys are required to run this frontend. All simulated AI agent responses are explicitly labeled **Demo Mode**. Shared demo state persists in browser `localStorage` and does **not** synchronize across separate computers or browsers until connected to the backend database.

---

## Documentation for Backend Team

- [FRONTEND_ARCHITECTURE.md](./docs/FRONTEND_ARCHITECTURE.md) — Layer architecture & implemented vs pending status
- [API_CONTRACTS.md](./docs/API_CONTRACTS.md) — Proposed REST endpoints, payloads, errors & agent events
- [AGENT_COMMUNICATION.md](./docs/AGENT_COMMUNICATION.md) — 7-agent roles, A2A flow & human-in-the-loop guarantees
- [BACKEND_INTEGRATION.md](./docs/BACKEND_INTEGRATION.md) — Switching `VITE_USE_MOCKS=false` & service mapping
- [DEMO_WORKFLOW.md](./docs/DEMO_WORKFLOW.md) — Exact step-by-step PAT1001 hackathon demonstration script

---

## Technology Stack

- **Core:** React 18, TypeScript 5, Vite 6, React Router 6
- **UI & Styling:** Tailwind CSS 3, Radix UI primitives + CVA, Lucide React icons
- **State, Forms & Data:** TanStack Query v5, TanStack Table v8, React Hook Form, Zod
- **Charts:** Recharts
- **HTTP Layer:** Axios centralized API services (`VITE_USE_MOCKS` switchable)
- **Quality & Tests:** ESLint, Prettier, Vitest, React Testing Library

---

## Installation & Local Run

```bash
cd frontend
cp .env.example .env
npm install
npm run dev      # Local dev server at http://localhost:5173
npm run lint     # ESLint checks
npm run test     # Vitest unit & workflow tests
npm run build    # Type-check & production bundle into dist/
```

---

## Environment Variables (`.env.example`)

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000/api` | Proposed backend API base URL |
| `VITE_USE_MOCKS` | `true` | Set to `false` to connect to real backend APIs (no silent fallback) |
| `VITE_ENABLE_DEMO_LOGIN` | `true` | Shows fictional quick-fill accounts on login screens |

> **Security:** Never place LLM API keys (e.g., `VITE_OPENAI_API_KEY`, `VITE_GEMINI_API_KEY`) in frontend environment variables. All LLM integration must live on the backend server.

---

## Fictional Demo Login Credentials

Password for all demo accounts: `Password@123`

| Workspace | Role | Email / Identifier | Route |
| --- | --- | --- | --- |
| **NovaCare Hospital (Primary)** | Hospital Staff / Nurse | `tpa.desk@novacarehospitals.example` | `/hospital` |
| **MediSure AI Insurance (Primary)** | Insurance Employee | `arvind.bhat@medisure.example` | `/admin` |
| Customer Portal (Secondary) | Policyholder | `surya.narayanan@example.com` | `/customer` |
| Corporate Portal (Secondary) | Corporate HR | `hr.benefits@vertexindia.example` | `/corporate` |

---

## Key Routes

- **Public Entry:** `/`, `/roles`, `/login`
- **Hospital Workspace:** `/hospital`, `/hospital/patients`, `/hospital/patients/:patientId`, `/hospital/bills`, `/hospital/verification`, `/hospital/bulk-verification`, `/hospital/pre-authorization`, `/hospital/claims`, `/hospital/documents`, `/hospital/assistant`, `/hospital/communication`, `/hospital/notifications`, `/hospital/reports`, `/hospital/profile`
- **Insurance Workspace:** `/admin`, `/admin/customers`, `/admin/policies`, `/admin/hospital-requests`, `/admin/claims`, `/admin/pre-authorizations`, `/admin/fraud-alerts`, `/admin/hospitals`, `/admin/agents`, `/admin/assistant`, `/admin/reports`, `/admin/audit-logs`, `/admin/settings`
- **Customer Portal:** `/customer`, `/customer/policies`, `/customer/plans`, `/customer/calculator`, `/customer/apply`, `/customer/claims`, `/customer/hospitals`, `/customer/documents`, `/customer/support`, `/customer/assistant`, `/customer/profile`
- **Corporate Portal:** `/corporate`, `/corporate/policies`, `/corporate/employees`, `/corporate/reports`, `/corporate/account`, `/corporate/assistant`

---

## Deployment on Vercel

1. Import the repository into Vercel with **Root Directory** set to `frontend`.
2. Build Command: `npm run build` | Output Directory: `dist`.
3. Configure environment variables (`VITE_USE_MOCKS=true` for standalone demo, or `VITE_USE_MOCKS=false` + `VITE_API_BASE_URL` for live backend).
4. `vercel.json` is pre-configured with SPA route fallback rewrites (`/(.*) → /index.html`).

---

## Known Limitations

- Demo Mode stores shared state in browser `localStorage` only — separate computers or browsers do not synchronize automatically.
- Frontend role checks govern UI navigation only; real authentication, JWT verification, and RBAC must be enforced by the backend API.
- File uploads store filename metadata only in Demo Mode; never upload real patient medical records.
- AI agent responses are simulated intent-based mock flows until the backend team connects real agents.
