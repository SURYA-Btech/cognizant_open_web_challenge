# Frontend Architecture — MediSure AI

## Overview

MediSure AI demonstrates **Agent-to-Agent (A2A) communication** between two independent healthcare organizations:

- **System A: NovaCare Hospital Workspace (`/hospital`)** — Used by hospital nurses and TPA staff to manage patients, bills, medical documents, insurance verification, cashless requests, claims, and the Hospital AI Agent.
- **System B: MediSure AI Insurance Company Workspace (`/admin`)** — Used by insurance company employees to manage customers, policies, incoming hospital requests, claims, fraud alerts, the 7-agent Activity Center, and the Insurance AI Assistant.
- **Optional Secondary Workspaces:**
  - Customer / Policyholder Portal (`/customer`)
  - Corporate HR Portal (`/corporate`)

## Design & Separation Principles

- **Distinct Branding:** NovaCare Hospital uses a medical blue/teal visual identity; MediSure AI Insurance uses a deep navy/blue enterprise identity.
- **Independent Login Experiences:** Each workspace renders its own organization-branded sign-in screen (`/login?role=hospital`, `/login?role=admin`, etc.). Hospital staff do **not** require insurance company credentials.
- **No Direct Frontend LLM Calls:** All AI chat requests route through typed service modules (`hospitalAgentService`, `insuranceAgentService`, `assistantService`). No LLM keys exist in frontend code.
- **No Silent Mock Fallback:** When `VITE_USE_MOCKS=false`, API errors surface directly to the UI with retry states rather than falling back to mock data.
- **Browser-Local Demo Synchronization:** In Demo Mode (`VITE_USE_MOCKS=true`), shared state persists inside `localStorage` under key `medisure_ai_demo_store_v2` so Hospital and Insurance workspaces share requests inside the same browser. It does **not** sync across different computers or browsers.

## Layer Structure

```text
src/
  components/
    agents/       # AgentCommTimeline (expandable A2A operational event timeline)
    assistant/    # AssistantChatWorkspace, AssistantResponseCard
    common/       # Logo, StatusBadge, ConfirmDialog, ActivityTimeline, EmptyState
    dashboard/    # StatCard
    forms/        # FileUploadDropzone
    tables/       # TanStack DataTable (search, filter, sort, pagination)
    ui/           # Radix UI + CVA primitives
  layouts/        # PublicLayout, PortalLayout, HospitalLayout, AdminLayout, CustomerLayout, CorporateLayout
  pages/
    public/       # Entry Portal (LandingPage), RoleSelectionPage, LoginPage
    hospital/     # Dashboard, HospitalPatients, PatientDetails, HospitalBills, PatientVerification, BulkVerification, PreAuthorization, HospitalClaims, HospitalDocuments, InsuranceCommunication, HospitalNotifications, HospitalReports
    admin/        # AdminDashboard, HospitalRequestsPage, FraudAlertsPage, ClaimsAdministration, AgentMonitoring, AdminSubPages
    assistant/    # Shared role-aware AI workspace page
    customer/     # Preserved Customer Portal
    corporate/    # Preserved Corporate Portal
  services/
    api/          # apiClient, client, authService, patientService, billingService, verificationService, claimService, hospitalAgentService, insuranceAgentService, agentCommunicationService, hospitalRequestService, assistantService, hospitalService, policyService, customerService, corporateService, premiumService
    mocks/        # mockData, mockAgentEvents, mockApi (localStorage persistence)
  types/          # Strict TypeScript domain & API contract interfaces
  context/        # AuthContext, NotificationContext (includes activePatientContext), ToastContext
  hooks/          # useAuth, usePolicies, useClaims
  routes/         # AppRoutes, ProtectedRoute, RoleRoute
  utils/          # constants, currency, dates, validation, cn
```

## Implemented vs Pending Backend

| Capability | Frontend Status | Backend Status |
| --- | --- | --- |
| Hospital Patients & Details | Implemented (Demo Mode) | Pending API |
| Hospital Billing & Line Items | Implemented (Demo Mode) | Pending API |
| Hospital AI Agent + Patient Context | Implemented (Simulated) | Pending LLM + Agent API |
| Agent-to-Agent Timeline UI | Implemented (Simulated) | Pending SSE/WebSocket/REST Events |
| Bulk Patient Verification (CSV) | Implemented (Demo Mode) | Pending Batch API |
| Cashless Requests & Live Sync | Implemented (`localStorage`) | Pending Shared DB |
| Insurance Hospital Requests Review | Implemented (`localStorage`) | Pending Shared DB |
| Fraud Alerts & 7-Agent Activity Center | Implemented (Simulated) | Pending Fraud/Agent Services |
| Authentication & Role Enforcement | UI Demo Auth Only | Pending Real JWT/RBAC Backend |
