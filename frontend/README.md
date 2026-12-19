# MediSure AI — Frontend Application

**Tagline:** *Intelligent Health Insurance, Simplified.*

A complete, responsive, multi-portal React + TypeScript frontend for **MediSure AI**, designed to connect Customers/Policyholders, Hospitals, Insurance Operations Employees, and Corporate HR Clients — ready for integration with a Python **FastAPI** backend, **LangGraph** multi-agent orchestration, and **PostgreSQL**.

---

## Technology Stack

- **Core:** React 18, TypeScript 5, Vite 6, React Router 6
- **Styling & UI:** Tailwind CSS 3, shadcn/ui-pattern components (Radix UI primitives + CVA), Lucide React icons
- **Data & Forms:** TanStack Query v5, TanStack Table v8, React Hook Form, Zod
- **Charts:** Recharts
- **HTTP Layer:** Axios with bearer token interceptor & replaceable mock API layer
- **Quality & Testing:** ESLint, Prettier, Vitest, React Testing Library

---

## Folder Structure

```text
frontend/
  public/
    logo.svg
  src/
    components/
      ui/               # Button, Card, Input, Select, Badge, Dialog, Tabs
      common/           # Logo, StatusBadge, ConfirmDialog, ActivityTimeline, EmptyState
      dashboard/        # StatCard
      forms/            # FileUploadDropzone
      tables/           # TanStack DataTable (search, sort, paginate)
      assistant/        # AssistantChatWorkspace, AssistantResponseCard
    pages/
      public/           # LandingPage, RoleSelectionPage, LoginPage
      customer/         # Dashboard, MyPolicies, ExplorePlans, PremiumCalculator, ApplicationForm, ClaimsPage, HospitalDirectory, SupportPage, Profile & Documents
      hospital/         # Dashboard, PatientVerification, BulkVerification, PreAuthorization, HospitalClaims, InsuranceCommunication, Reports & Profile
      admin/            # Dashboard, ClaimsAdministration, AgentMonitoring, Customers, Policies, Applications, PreAuths, HospitalNetwork, Corporates, Reports, AuditLogs, Settings
      corporate/        # CorporateDashboard, EmployeeManagement, GroupPolicies
      assistant/        # Full-page AssistantPage
    layouts/            # PublicLayout, PortalLayout, CustomerLayout, HospitalLayout, AdminLayout, CorporateLayout
    services/
      api/              # client, authService, customerService, policyService, premiumService, claimService, hospitalService, verificationService, assistantService, corporateService
      mocks/            # mockData.ts (Indian names/cities, ₹), mockApi.ts (in-memory store)
    types/              # Strict TS interfaces for all domain models & API contracts
    hooks/              # useAuth, usePolicies, useClaims
    context/            # AuthContext, NotificationContext, ToastContext
    routes/             # AppRoutes, ProtectedRoute, RoleRoute
    utils/              # currency, dates, validation, constants, cn
  tests/                # Vitest + React Testing Library suite
  .env.example
  vercel.json
```

---

## Installation & Commands

```bash
cd frontend
cp .env.example .env
npm install
npm run dev      # Start local dev server on http://localhost:5173
npm run lint     # Run ESLint
npm run test     # Run Vitest unit & component tests
npm run build    # Type-check and build production bundle into dist/
```

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | FastAPI backend base URL |
| `VITE_USE_MOCKS` | `true` | Set to `false` to switch services to real REST API calls |
| `VITE_ENABLE_DEMO_LOGIN` | `true` | Displays fictional quick-fill demo accounts on the login page |

---

## Demo Login Accounts (Fictional)

Password for all demo accounts: `Password@123`

| Role | Email / User ID | Portal Route |
| --- | --- | --- |
| Customer | `surya.narayanan@example.com` | `/customer` |
| Hospital Management | `tpa.desk@novacarehospitals.example` | `/hospital` |
| Insurance Employee | `arvind.bhat@medisure.example` | `/admin` |
| Corporate Client | `hr.benefits@vertexindia.example` | `/corporate` |

---

## Available Routes

- **Public:** `/`, `/roles`, `/login`
- **Customer:** `/customer`, `/customer/policies`, `/customer/plans`, `/customer/calculator`, `/customer/apply`, `/customer/claims`, `/customer/hospitals`, `/customer/documents`, `/customer/support`, `/customer/assistant`, `/customer/profile`
- **Hospital:** `/hospital`, `/hospital/verification`, `/hospital/bulk-verification`, `/hospital/pre-authorization`, `/hospital/claims`, `/hospital/communication`, `/hospital/reports`, `/hospital/assistant`, `/hospital/profile`
- **Admin:** `/admin`, `/admin/customers`, `/admin/policies`, `/admin/applications`, `/admin/claims`, `/admin/pre-authorizations`, `/admin/hospitals`, `/admin/corporates`, `/admin/agents`, `/admin/reports`, `/admin/audit-logs`, `/admin/settings`
- **Corporate:** `/corporate`, `/corporate/policies`, `/corporate/employees`, `/corporate/reports`, `/corporate/account`, `/corporate/assistant`

---

## FastAPI Backend Integration Contracts

Toggle `VITE_USE_MOCKS=false` to point all services to `VITE_API_BASE_URL`. Proposed REST endpoints:

- `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- `GET /customers/me`, `GET /customers`, `PATCH /customers/{id}`
- `GET /plans`, `GET /policies`, `GET /policies/{policyId}`, `POST /applications`
- `POST /premiums/quote` (deterministic backend pricing engine — never calculated by an LLM)
- `GET /hospitals`, `POST /eligibility/verify`, `POST /eligibility/bulk`, `GET /eligibility/requests`
- `POST /pre-authorizations`, `GET /pre-authorizations`, `PATCH /pre-authorizations/{id}`
- `POST /claims`, `GET /claims`, `GET /claims/{claimId}`, `POST /claims/{claimId}/review`
- `POST /assistant/chat` (returns typed `response_type`: `text`, `policy_details`, `premium_quote`, `hospital_results`, `claim_status`, `verification_results`, `confirmation_required`, `application_status`, `error`)
- `GET /agents/status`, `GET /agents/activity`, `GET /admin/analytics`, `GET /admin/audit-logs`
- `GET /corporate/accounts`, `GET /corporate/employees`, `POST /corporate/requests`
- `GET /notifications`, `POST /notifications/mark-read`

---

## Deployment on Vercel

1. Import the repository into Vercel and set **Root Directory** to `frontend`.
2. Build command: `npm run build` | Output directory: `dist`.
3. Configure environment variables (`VITE_API_BASE_URL`, `VITE_USE_MOCKS=true` for standalone demo).
4. `vercel.json` is included with SPA route fallback rewrites to `/index.html`.

---

## Security Notes & Known Limitations

- All data (customers, policies, hospitals, claims, verifications) is fictional mock data stored in memory for the current browser session.
- Frontend role checks govern UI navigation only; real authentication and RBAC must be enforced by the backend.
- The AI assistant never independently approves or rejects claims and requires user confirmation cards before mock submissions.
- Corporate HR views intentionally omit individual employee medical details.
- File uploads only track filenames in memory for demo purposes; real medical documents are never persisted in `localStorage`.
