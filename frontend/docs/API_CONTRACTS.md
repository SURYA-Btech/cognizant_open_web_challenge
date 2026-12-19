# Proposed API Contracts — MediSure AI

> **Notice:** All endpoints listed below are **proposed contracts** for the backend team. They are not live yet unless connected via `VITE_API_BASE_URL` with `VITE_USE_MOCKS=false`.

Base URL (configurable via `.env`): `http://localhost:8000/api`

All protected endpoints expect:
```http
Authorization: Bearer <access_token>
Content-Type: application/json
```

---

## Standard Error Response

```json
{
  "code": "POLICY_NOT_FOUND",
  "message": "No matching policy found for the provided policy number.",
  "details": "Checked active and expired policy registries.",
  "status": 404,
  "requestId": "REQ1001",
  "retryable": false
}
```

---

## 1. Authentication

- `POST /api/auth/login` — Request: `{ "identifier": "string", "password": "string", "role": "hospital | admin | customer | corporate" }` → Response: `{ "token": "jwt", "user": { ... }, "expiresAt": "ISO_TIMESTAMP" }`
- `POST /api/auth/logout` — Revokes active session/token.
- `GET /api/auth/me` — Returns authenticated `User` object.

---

## 2. Hospital Patients & Documents

- `GET /api/hospital/patients` — List patients registered at authenticated hospital.
- `GET /api/hospital/patients/:id` — Fetch single patient detail (`HospitalPatient`).
- `POST /api/hospital/patients` — Register patient.
- `PATCH /api/hospital/patients/:id` — Update patient record.
- `POST /api/documents/upload` — Upload supporting medical document metadata/multipart file.
- `GET /api/documents/:id` — Fetch/download authorized document.

---

## 3. Hospital Billing

- `GET /api/hospital/bills` — Optional query `?patientId=PAT1001`.
- `GET /api/hospital/bills/:id` — Fetch itemized bill (`HospitalBill`).
- `POST /api/hospital/bills` — Create bill (`lineItems`, `totalAmount`, `estimatedInsuranceCoverage`, `estimatedPatientPayable`).
- `PATCH /api/hospital/bills/:id` — Edit draft bill or link claim/request ID.

> Note: `estimatedInsuranceCoverage` is calculated as an estimate only. Final `approvedInsuranceCoverage` must originate from the insurance backend.

---

## 4. Insurance Verification

### `POST /api/verification/insurance`
Request:
```json
{
  "patientId": "PAT1001",
  "patientName": "Aarav Kumar",
  "policyNumber": "POL1001",
  "dob": "1992-03-14",
  "insuranceCompany": "MediSure AI",
  "treatmentCategory": "Cardiology",
  "admissionType": "Cashless",
  "hospitalId": "HOSP-01"
}
```
Response:
```json
{
  "requestId": "REQ1001",
  "status": "completed",
  "sourceAgent": "HospitalAgent",
  "targetAgent": "InsuranceAgent",
  "result": {
    "patientId": "PAT1001",
    "policyNumber": "POL1001",
    "policyStatus": "active",
    "totalCoverage": 500000,
    "usedCoverage": 150000,
    "remainingCoverage": 350000,
    "cashlessEligible": true
  }
}
```

- `POST /api/verification/bulk` — Accepts `{ insuranceCompany, hospitalId, records: [...] }`.
- `GET /api/verification/:requestId` — Returns batch or single verification result.

---

## 5. Hospital & Insurance AI Agents

### `POST /api/agents/hospital/chat`
Request:
```json
{
  "requestId": "REQ1001",
  "conversationId": "CONV1001",
  "hospitalId": "HOSP-01",
  "patientId": "PAT1001",
  "policyNumber": "POL1001",
  "message": "Verify insurance eligibility",
  "intent": "insurance_verification",
  "patient_context": {
    "patientId": "PAT1001",
    "patientName": "Aarav Kumar",
    "policyNumber": "POL1001",
    "hospitalId": "HOSP-01",
    "hospitalName": "NovaCare Hospital",
    "insuranceCompany": "MediSure AI"
  }
}
```
Response includes `response_type` (`patient_verification`, `bill_summary`, `claim_status`, `pending_requests`, `verification_results`, `confirmation_required`, `text`), `data`, `actions`, and `activity_steps`.

- `GET /api/agents/hospital/conversations`
- `GET /api/agents/hospital/conversations/:id`
- `POST /api/agents/insurance/chat`
- `GET /api/agents/insurance/conversations`

---

## 6. Agent Communication & Operational Events

- `GET /api/agents/requests/:requestId` — Full request trace with events.
- `GET /api/agents/requests/:requestId/events` — Operational event list only (no private LLM reasoning).
- `GET /api/agents/activity` — Recent cross-agent activity logs.
- `GET /api/agents/status` — Status cards for all 7 agents.

Example Agent Event:
```json
{
  "requestId": "REQ1001",
  "agent": "InsuranceAgent",
  "sendingAgent": "Hospital AI Agent",
  "receivingAgent": "Insurance AI Agent",
  "taskType": "Policy Lookup",
  "action": "Checking policy eligibility",
  "status": "processing",
  "timestamp": "2026-12-19T10:30:00Z"
}
```

---

## 7. Hospital Requests Bridge (System A ↔ System B)

- `POST /api/hospital/requests` — Submitted by hospital (`Policy Verification`, `Cashless Eligibility`, `Bill Verification`, `Pre-Authorization`, `Claim Submission`, `Claim Status Enquiry`).
- `GET /api/hospital/requests` — Hospital view of its submitted requests and updated statuses.
- `GET /api/hospital/requests/:id` — Single request detail.
- `GET /api/insurance/hospital-requests` — Insurance Company incoming queue.
- `GET /api/insurance/hospital-requests/:id` — Single request with fraud flags & agent events.
- `PATCH /api/insurance/hospital-requests/:id/review` — Body: `{ "requestStatus": "Approved | Rejected | Additional Documents Required", "reviewRemarks": "string", "approvedAmount": 60000 }`.

---

## 8. Policies, Claims & Fraud Alerts

- `GET /api/policies`, `GET /api/policies/:id`
- `POST /api/claims`, `GET /api/claims`, `GET /api/claims/:id`, `PATCH /api/claims/:id/review`
- `GET /api/insurance/fraud-alerts`, `PATCH /api/insurance/fraud-alerts/:id`
