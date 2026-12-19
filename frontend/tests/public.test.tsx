import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastProvider } from '@/context/ToastContext';
import { AuthProvider } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { LandingPage } from '@/pages/public/LandingPage';
import { PublicAssistantPage } from '@/pages/public/PublicAssistantPage';
import { PublicPremiumCalculatorPage } from '@/pages/public/services/PublicPremiumCalculatorPage';
import { PolicyComparisonPage } from '@/pages/public/services/PolicyComparisonPage';
import { PublicClaimsPage } from '@/pages/public/services/PublicClaimsPage';
import { LLMSettingsPage } from '@/pages/public/LLMSettingsPage';
import { ContactPage } from '@/pages/public/ContactPage';

function renderRoute(ui: React.ReactElement, initialRoute = '/') {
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

describe('MediSure AI Public Platform', () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it('renders the public landing page with hero, features, and multi-agent architecture', () => {
    renderRoute(<LandingPage />);
    expect(screen.getByText(/Healthcare Insurance,/i)).toBeInTheDocument();
    expect(screen.getByText(/Simplified by Intelligence\./i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Start Chatting/i })).toBeInTheDocument();
    expect(screen.getByText(/Simple Questions\. Intelligent Solutions\./i)).toBeInTheDocument();
    expect(screen.getByText(/Powered by a Team of Specialized AI Agents\./i)).toBeInTheDocument();
    expect(screen.getByText(/Have an Insurance Question\?/i)).toBeInTheDocument();
  });

  it('opens the AI assistant, sends a message, and shows collapsible agent activity', async () => {
    const user = userEvent.setup();
    renderRoute(
      <Routes>
        <Route path="/assistant" element={<PublicAssistantPage />} />
        <Route path="/" element={<div>Home</div>} />
      </Routes>,
      '/assistant',
    );

    expect(screen.getByText(/Hello! Welcome to MediSure AI\./i)).toBeInTheDocument();
    const input = screen.getByLabelText(/Chat message input/i);
    await user.type(input, 'Compare different health insurance policies');
    await user.click(screen.getByLabelText(/Send message/i));

    await waitFor(
      () => {
        expect(screen.getByRole('button', { name: /View AI Agent Activity/i })).toBeInTheDocument();
      },
      { timeout: 4000 },
    );

    await user.click(screen.getByRole('button', { name: /View AI Agent Activity/i }));
    expect(screen.getAllByText(/Coordinator Agent/i).length).toBeGreaterThan(0);
  });

  it('updates premium calculator estimate live when changing plan type', async () => {
    const user = userEvent.setup();
    renderRoute(<PublicPremiumCalculatorPage />, '/services/premium-calculator');

    expect(screen.getByText(/Estimate only — not an official insurer quotation/i)).toBeInTheDocument();
    const familyText = screen.getAllByText(/Family Floater Estimate/i);
    expect(familyText.length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: /Individual Plan/i }));
    expect(screen.getByText(/Individual Health Estimate/i)).toBeInTheDocument();
  });

  it('loads policy comparison table and toggles differences filter', async () => {
    const user = userEvent.setup();
    renderRoute(<PolicyComparisonPage />, '/services/policy-comparison');

    await waitFor(() => {
      expect(screen.getByText(/Comparison Criteria/i)).toBeInTheDocument();
    });

    const toggle = screen.getByRole('checkbox', { name: /Highlight Differences Only/i });
    await user.click(toggle);
    expect(toggle).toBeChecked();
  });

  it('switches between cashless and reimbursement claim tabs and checks checklist items', async () => {
    const user = userEvent.setup();
    renderRoute(<PublicClaimsPage />, '/services/claims');

    expect(screen.getByText(/Cashless Document Checklist/i)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Reimbursement Claim Flow/i }));
    expect(screen.getByText(/Reimbursement Document Checklist/i)).toBeInTheDocument();
  });

  it('manages optional BYOK LLM session config without exposing key', async () => {
    const user = userEvent.setup();
    renderRoute(<LLMSettingsPage />, '/settings/llm');

    expect(screen.getByText(/Platform Default Active/i)).toBeInTheDocument();
    await user.type(screen.getByLabelText(/API Key \(Optional\)/i), 'sk-demo-test-key-12345');
    await user.click(screen.getByRole('button', { name: /Save Session Configuration/i }));

    expect(screen.getByText(/Session configuration saved/i)).toBeInTheDocument();
    expect(screen.getByText(/BYOK Session Active/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Remove API Key/i }));
    expect(screen.getByText(/API key removed/i)).toBeInTheDocument();
  });

  it('validates and submits the contact form in demo mode', async () => {
    const user = userEvent.setup();
    renderRoute(<ContactPage />, '/contact');

    await user.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(screen.getByText(/Please enter your full name\./i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Full Name/i), 'Priya Sharma');
    await user.type(screen.getByLabelText(/Email Address/i), 'priya@example.com');
    await user.type(screen.getByLabelText(/Subject/i), 'Family health cover');
    await user.type(screen.getByLabelText(/Message/i), 'Looking for guidance on family floater plans.');
    await user.click(screen.getByRole('button', { name: /Send Message/i }));

    await waitFor(
      () => {
        expect(screen.getByText(/Message Received \(Demo Mode\)/i)).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });
});
