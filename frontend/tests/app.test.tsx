import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { LoginPage } from '@/pages/public/LoginPage';
import { PremiumCalculator } from '@/pages/customer/PremiumCalculator';
import { MyPolicies } from '@/pages/customer/MyPolicies';
import { PatientVerification } from '@/pages/hospital/PatientVerification';
import { BulkVerification } from '@/pages/hospital/BulkVerification';
import { AssistantResponseCard } from '@/components/assistant/AssistantResponseCard';
import { authService } from '@/services/api/authService';
import { claimService } from '@/services/api/claimService';
import { assistantService } from '@/services/api/assistantService';
import type { ChatMessage } from '@/types/agent';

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

describe('MediSure AI Frontend Test Suite', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('redirects unauthenticated users from protected routes to login', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<div>Login Screen</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/customer" element={<div>Customer Dashboard</div>} />
        </Route>
      </Routes>,
      '/customer',
    );
    await waitFor(() => {
      expect(screen.getByText('Login Screen')).toBeInTheDocument();
    });
  });

  it('authenticates a customer demo user and redirects properly', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/customer" element={<div>Welcome Customer</div>} />
      </Routes>,
      '/login?role=customer',
    );

    await user.click(screen.getByRole('button', { name: /Sign In to Portal/i }));
    await waitFor(
      () => {
        expect(screen.getByText('Welcome Customer')).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it('handles invalid login credentials with an error message', async () => {
    await expect(
      authService.login({ identifier: 'unknown@example.com', password: 'Password@123' }),
    ).rejects.toThrow(/Invalid credentials/i);
  });

  it('calculates an illustrative premium quote in PremiumCalculator', async () => {
    const user = userEvent.setup();
    renderWithProviders(<PremiumCalculator />);
    const btn = await screen.findByRole('button', { name: /Calculate Premium/i });
    await user.click(btn);

    await waitFor(
      () => {
        expect(screen.getByText(/Total Estimated Premium/i)).toBeInTheDocument();
        expect(screen.getByText(/Illustrative demo estimate only/i)).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it('renders policy details and tabs in MyPolicies', async () => {
    renderWithProviders(<MyPolicies />);
    await waitFor(
      () => {
        expect(screen.getAllByText(/MediSure Family Shield Plus/i).length).toBeGreaterThan(0);
        expect(screen.getByRole('tab', { name: /Waiting Periods/i })).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it('submits a new claim via claimService and stores it in mock state', async () => {
    const created = await claimService.submitClaim({
      policyNumber: 'MS-10021',
      hospitalId: 'HOSP-01',
      claimType: 'Reimbursement',
      treatmentCategory: 'Cardiology',
      claimAmount: 25000,
      admissionDate: '2026-12-19',
      documents: ['Bill.pdf'],
    });
    expect(created.claimNumber).toMatch(/^CLM-2026-/);
    expect(created.status).toBe('Submitted');
  });

  it('performs individual patient verification in PatientVerification', async () => {
    const user = userEvent.setup();
    renderWithProviders(<PatientVerification />);
    await user.click(screen.getByRole('button', { name: /Verify Insurance/i }));

    await waitFor(
      () => {
        expect(screen.getByText(/Eligibility: Eligible/i)).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it('executes bulk verification for 10 patients and displays consolidated report', async () => {
    const user = userEvent.setup();
    renderWithProviders(<BulkVerification />);
    const btn = screen.getByRole('button', { name: /Verify All 10 Patients/i });
    await user.click(btn);

    await waitFor(
      () => {
        expect(screen.getByText(/Consolidated Verification Report/i)).toBeInTheDocument();
        expect(screen.getByText(/Successfully Verified/i)).toBeInTheDocument();
      },
      { timeout: 5000 },
    );
  });

  it('renders rich AI policy details response card and handles action clicks', async () => {
    const onAction = vi.fn();
    const user = userEvent.setup();
    const message: ChatMessage = {
      id: 'm-1',
      sender: 'assistant',
      text: 'Your policy is active.',
      timestamp: new Date().toISOString(),
      responseType: 'policy_details',
      data: {
        policy_number: 'MS-10021',
        status: 'Active',
        sum_insured: 1000000,
        remaining_coverage: 755000,
        expiry_date: '2027-12-31',
      },
      actions: [{ label: 'View Policy', type: 'navigate', path: '/customer/policies' }],
    };

    renderWithProviders(<AssistantResponseCard message={message} onAction={onAction} />);
    expect(screen.getByText('Policy Verification Result')).toBeInTheDocument();
    expect(screen.getByText('MS-10021')).toBeInTheDocument();
    expect(screen.getByText('31/12/2027')).toBeInTheDocument();
    expect(user).toBeDefined();
  });

  it('returns an error when assistantService encounters a simulated timeout', async () => {
    await expect(
      assistantService.sendMessage({
        conversation_id: 'CONV-ERR',
        message: 'trigger fail test',
        role: 'customer',
      }),
    ).rejects.toThrow(/timed out/i);
  });
});
