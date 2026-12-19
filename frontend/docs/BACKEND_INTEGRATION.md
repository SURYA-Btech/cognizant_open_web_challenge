# Backend Integration Guide — MediSure AI

## 1. Where Backend URLs Are Configured

Edit `frontend/.env` (copy from `frontend/.env.example`):

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_USE_MOCKS=false
VITE_ENABLE_DEMO_LOGIN=false
```

> **Security Warning:** Never place LLM API keys (such as `VITE_OPENAI_API_KEY` or `VITE_GEMINI_API_KEY`) in frontend `.env` files. All `VITE_*` variables are publicly bundled into browser JavaScript. Keep LLM credentials strictly on the backend server.

## 2. How Mode Switching Works

`src/utils/constants.ts` reads:
- `API_CONFIG.useMocks`: When `true` (default), services read/write the shared `localStorage` mock store. When `false`, services call `apiClient` (Axios) against `VITE_API_BASE_URL`.
- **No silent fallback:** In Real API Mode (`VITE_USE_MOCKS=false`), failed backend calls reject cleanly and display error + Retry UI rather than secretly returning mock data.

## 3. Service-to-Endpoint Mapping

| Frontend Service File | Proposed Backend Endpoints |
| --- | --- |
| `src/services/api/authService.ts` | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| `src/services/api/patientService.ts` | `GET/POST /hospital/patients`, `GET/PATCH /hospital/patients/:id`, `POST /documents/upload` |
| `src/services/api/billingService.ts` | `GET/POST /hospital/bills`, `GET/PATCH /hospital/bills/:id` |
| `src/services/api/verificationService.ts` | `POST /eligibility/verify`, `POST /eligibility/bulk`, `GET /eligibility/requests` |
| `src/services/api/hospitalAgentService.ts` | `POST /agents/hospital/chat`, `GET /agents/hospital/conversations`, `GET /agents/hospital/conversations/:id` |
| `src/services/api/insuranceAgentService.ts` | `POST /agents/insurance/chat`, `GET /agents/insurance/conversations` |
| `src/services/api/agentCommunicationService.ts` | `GET /agents/status`, `GET /agents/activity`, `GET /agents/requests/:requestId`, `GET /agents/requests/:requestId/events` |
| `src/services/api/hospitalRequestService.ts` | `POST/GET /hospital/requests`, `GET /insurance/hospital-requests`, `PATCH /insurance/hospital-requests/:id/review`, `GET/PATCH /insurance/fraud-alerts` |
| `src/services/api/claimService.ts` | `POST/GET /claims`, `GET /claims/:id`, `POST /claims/:id/review` |
| `src/services/api/hospitalService.ts` | `GET /hospitals`, `PATCH /hospitals/:id`, `GET/POST /pre-authorizations`, `PATCH /pre-authorizations/:id` |

## 4. Real-Time Agent Events (Optional Enhancement)

The frontend currently renders operational step arrays returned by `POST /api/agents/hospital/chat` and `GET /api/agents/requests/:requestId/events`. Once the backend supports streaming, you can replace the awaited `sendMessage()` call in `AssistantChatWorkspace.tsx` with **Server-Sent Events (SSE)** or **WebSockets** updating `activitySteps` incrementally in real time.

## 5. Authorization Note

Frontend route guards (`ProtectedRoute`, `RoleRoute`) only improve UX navigation. The backend **must** enforce JWT validation, hospital-tenant isolation, role-based access control (RBAC), and CORS origins before production deployment.
