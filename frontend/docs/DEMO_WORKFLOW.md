# End-to-End Hackathon Demo Workflow

Use this exact script to demonstrate **MediSure AI** in Demo Mode (`VITE_USE_MOCKS=true`) without any backend or API keys.

## Step-by-Step Script (PAT1001 — Aarav Kumar)

1. **Open the Entry Portal** (`/`):
   - Point out the two **independent** primary systems: **NovaCare Hospital (System A)** and **MediSure AI Insurance Co. (System B)**.
2. **Sign into Hospital Workspace** (`/login?role=hospital`):
   - Click **Sign In to Portal** using demo account `tpa.desk@novacarehospitals.example` / `Password@123`.
   - Emphasize that the nurse does **not** log into the insurance company's portal.
3. **Review Patients & Bills**:
   - Open **Patients** (`/hospital/patients`) and select **PAT1001 — Aarav Kumar** (`POL1001`, MediSure AI, Active).
   - Open **Patient Details** (`/hospital/patients/PAT1001`) to show admission, assigned doctor, policy balance (₹5,00,000 total / ₹1,50,000 used / ₹3,50,000 remaining), and linked bill `BILL1001` (₹75,000 total / ₹60,000 **estimated** insurance / ₹15,000 **estimated** patient payable).
4. **Launch Hospital AI Agent with Automatic Context**:
   - Click **Ask Hospital AI Agent**.
   - Confirm the **PAT1001 • Aarav Kumar • POL1001** context card automatically appears inside the chat header.
5. **Run Insurance Verification**:
   - Type or click: *"Verify the insurance eligibility of this patient."*
   - Expand the **Agent Communication Timeline** to show the step-by-step Hospital AI Agent → Insurance AI Agent → Policy Verification Agent flow (`REQ100x`, labeled **Demo Mode**).
   - Show the structured verification result card with all coverage fields and 6 action buttons.
6. **Submit Cashless Treatment Request**:
   - Click **Submit Cashless Request** directly from the result card (or open `/hospital/pre-authorization?patientId=PAT1001`).
   - Note the generated Request ID (e.g., `REQ1006`).
7. **Switch to Insurance Company Workspace**:
   - Sign out and sign into `/login?role=admin` (`arvind.bhat@medisure.example` / `Password@123`).
   - Open **Hospital Requests** (`/admin/hospital-requests`).
   - Verify the exact request from Aarav Kumar appears immediately with its A2A communication trace and fraud risk score.
8. **Review & Approve Request**:
   - Click **Approve**, enter remarks (e.g., *"Verified cardiac package eligibility and tariff."*), and confirm.
9. **Verify Status Sync Back in Hospital Workspace**:
   - Sign out and sign back into **Hospital Workspace**.
   - Open **Cashless Requests** (`/hospital/pre-authorization`) or **Patient Details** (`/hospital/patients/PAT1001`) to see the updated **Approved** status and insurance remarks!

## Bonus Demo Flows

- **Bulk Patient Verification** (`/hospital/bulk-verification`): Pre-loaded with 10 patients, supports CSV upload, template download, partial failure simulation & retry, and CSV export.
- **Fraud Alerts** (`/admin/fraud-alerts`): Investigate flagged high-risk request `REQ1003` (Kabir Sharma, Risk Score 74/100).
- **7-Agent Activity Center** (`/admin/agents`): Filter expandable traces by agent, Request ID, or status.
- **Reset Demo Data:** Go to Insurance Workspace → **Settings** → **Reset Demo Data** anytime to restore the clean initial seed state.

> **Limitation Notice:** Demo Mode uses browser-local `localStorage` so both workspaces stay synchronized in the **same browser on the same computer**. Cross-device sync requires connecting the teammates' backend database.
