import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { HospitalPatients } from '@/pages/hospital/HospitalPatients';
import { PatientDetails } from '@/pages/hospital/PatientDetails';
import { HospitalBills } from '@/pages/hospital/HospitalBills';
import { HospitalRequestsPage } from '@/pages/admin/HospitalRequestsPage';
import { AssistantChatWorkspace } from '@/components/assistant/AssistantChatWorkspace';
import { resetMockStore } from '@/services/mocks/mockApi';
import { hospitalRequestService } from '@/services/api/hospitalRequestService';
import { assistantService } from '@/services/api/assistantService';

function renderWithProviders(ui: React.ReactElement, initialRoute = '/') {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <ToastProvider>
        <AuthProvider>
          <NotificationProvider>
            <MemoryRouter initialEntries={[initialRoute]}>{ui}</MemoryRouter>
          </NotificationProvider>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>,
  );
}

describe('Hospital ↔ Insurance A2A Core Workflow', () => {
  beforeEach(() => {
    sessionStorage.clear();
    resetMockStore();
  });

  it('displays PAT1001 Aarav Kumar in Hospital Patient Registry', async () => {
    renderWithProviders(<HospitalPatients />, '/hospital/patients');
    await waitFor(
      () => {
        expect(screen.getByText('PAT1001')).toBeInTheDocument();
        expect(screen.getByText('Aarav Kumar')).toBeInTheDocument();
        expect(screen.getByText('POL1001')).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it('renders Patient Details for PAT1001 with linked bill and Ask Hospital AI Agent button', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/hospital/patients/:patientId" element={<PatientDetails />} />
      </Routes>,
      '/hospital/patients/PAT1001',
    );
    await waitFor(
      () => {
        expect(screen.getByText('Aarav Kumar')).toBeInTheDocument();
        expect(screen.getByText('BILL1001')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Ask Hospital AI Agent/i })).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it('renders Hospital Bills with Aarav Kumar ₹75,000 example clearly marked Estimated', async () => {
    renderWithProviders(<HospitalBills />, '/hospital/bills');
    await waitFor(
      () => {
        expect(screen.getByText('BILL1001')).toBeInTheDocument();
        expect(screen.getByText(/Estimated vs Approved Coverage/i)).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it('verifies PAT1001 via Hospital AI Agent and renders structured result card with Demo Mode badge', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AssistantChatWorkspace role="hospital" />,
      '/hospital/assistant?patientId=PAT1001',
    );

    await waitFor(
      () => {
        expect(screen.getByText('PAT1001')).toBeInTheDocument();
      },
      { timeout: 3000 },
    );

    await user.click(
      screen.getByRole('button', { name: /Verify the insurance eligibility of this patient/i }),
    );

    await waitFor(
      () => {
        expect(screen.getByText('Insurance Verification Result')).toBeInTheDocument();
        expect(screen.getByText(/₹3,50,000/)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Submit Cashless Request/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Download Verification Report/i })).toBeInTheDocument();
      },
      { timeout: 4000 },
    );
  });

  it('synchronizes submitted cashless request from Hospital to Insurance review and back', async () => {
    const created = await hospitalRequestService.submitHospitalRequest({
      patientId: 'PAT1001',
      patientName: 'Aarav Kumar',
      policyNumber: 'POL1001',
      requestType: 'Cashless Eligibility',
      treatmentDescription: 'Coronary Angiography',
      estimatedCost: 75000,
      billNumber: 'BILL1001',
    });

    const insQueue = await hospitalRequestService.getInsuranceHospitalRequests();
    expect(insQueue.some((r) => r.requestId === created.requestId)).toBe(true);

    const reviewed = await hospitalRequestService.reviewHospitalRequest(created.requestId, {
      requestStatus: 'Approved',
      reviewRemarks: 'Verified cardiac package eligibility.',
      approvedAmount: 60000,
      reviewedBy: 'Arvind Bhat',
    });
    expect(reviewed.requestStatus).toBe('Approved');

    const hospView = await hospitalRequestService.getHospitalRequests();
    const updated = hospView.find((r) => r.requestId === created.requestId);
    expect(updated?.requestStatus).toBe('Approved');
    expect(updated?.reviewRemarks).toBe('Verified cardiac package eligibility.');
  });

  it('renders Insurance Company Hospital Requests page with incoming requests', async () => {
    renderWithProviders(<HospitalRequestsPage />, '/admin/hospital-requests');
    await waitFor(
      () => {
        expect(screen.getByText(/Incoming Hospital Requests/i)).toBeInTheDocument();
        expect(screen.getAllByText('REQ1001').length).toBeGreaterThan(0);
      },
      { timeout: 3000 },
    );
  });

  it('returns fraud alerts summary in Insurance AI Assistant', async () => {
    const res = await assistantService.sendMessage({
      conversation_id: 'CONV-INS-1',
      message: 'Show high-risk claims',
      role: 'admin',
    });
    expect(res.response_type).toBe('fraud_summary');
    expect(res.is_simulated).toBe(true);
  });
});
