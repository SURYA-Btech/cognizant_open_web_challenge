import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { CustomerLayout } from '@/layouts/CustomerLayout';
import { HospitalLayout } from '@/layouts/HospitalLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { CorporateLayout } from '@/layouts/CorporateLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleRoute } from './RoleRoute';

import { LandingPage } from '@/pages/public/LandingPage';
import { PublicAssistantPage } from '@/pages/public/PublicAssistantPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { LLMSettingsPage } from '@/pages/public/LLMSettingsPage';
import { EnrollmentPage } from '@/pages/public/services/EnrollmentPage';
import { PublicPremiumCalculatorPage } from '@/pages/public/services/PublicPremiumCalculatorPage';
import { PolicyComparisonPage } from '@/pages/public/services/PolicyComparisonPage';
import { PolicyDetailsPage } from '@/pages/public/services/PolicyDetailsPage';
import { PublicClaimsPage } from '@/pages/public/services/PublicClaimsPage';
import { AccidentAssistancePage } from '@/pages/public/services/AccidentAssistancePage';
import { RoleSelectionPage } from '@/pages/public/RoleSelectionPage';
import { LoginPage } from '@/pages/public/LoginPage';

import { CustomerDashboard } from '@/pages/customer/CustomerDashboard';
import { ExplorePlans } from '@/pages/customer/ExplorePlans';
import { PremiumCalculator } from '@/pages/customer/PremiumCalculator';
import { ApplicationForm } from '@/pages/customer/ApplicationForm';
import { MyPolicies } from '@/pages/customer/MyPolicies';
import { ClaimsPage } from '@/pages/customer/ClaimsPage';
import { HospitalDirectory } from '@/pages/customer/HospitalDirectory';
import { SupportPage } from '@/pages/customer/SupportPage';
import { CustomerDocuments, CustomerProfile } from '@/pages/customer/CustomerProfile';

import { HospitalDashboard } from '@/pages/hospital/HospitalDashboard';
import { HospitalPatients } from '@/pages/hospital/HospitalPatients';
import { PatientDetails } from '@/pages/hospital/PatientDetails';
import { HospitalBills } from '@/pages/hospital/HospitalBills';
import { HospitalDocuments } from '@/pages/hospital/HospitalDocuments';
import { HospitalNotifications } from '@/pages/hospital/HospitalNotifications';
import { PatientVerification } from '@/pages/hospital/PatientVerification';
import { BulkVerification } from '@/pages/hospital/BulkVerification';
import { PreAuthorizationPage } from '@/pages/hospital/PreAuthorization';
import { HospitalClaims } from '@/pages/hospital/HospitalClaims';
import { InsuranceCommunication } from '@/pages/hospital/InsuranceCommunication';
import { HospitalProfile, HospitalReports } from '@/pages/hospital/HospitalReports';

import { AdminDashboard } from '@/pages/admin/AdminDashboard';
import { HospitalRequestsPage } from '@/pages/admin/HospitalRequestsPage';
import { FraudAlertsPage } from '@/pages/admin/FraudAlertsPage';
import { ClaimsAdministration } from '@/pages/admin/ClaimsAdministration';
import { AgentMonitoring } from '@/pages/admin/AgentMonitoring';
import {
  AdminSettingsPage,
  ApplicationsAdmin,
  AuditLogsPage,
  CorporateAccountsAdmin,
  CustomerManagement,
  HospitalNetworkAdmin,
  PolicyManagement,
  PreAuthAdmin,
  ReportsPage,
} from '@/pages/admin/AdminSubPages';

import {
  CorporateDashboard,
  EmployeeManagement,
  GroupPolicies,
} from '@/pages/corporate/CorporatePages';

import { AssistantPage } from '@/pages/assistant/AssistantPage';

export const AppRoutes: React.FC = () => (
  <Routes>
    {/* Full-height Public AI Assistant Route (No Login Required) */}
    <Route path="/assistant" element={<PublicAssistantPage />} />

    {/* Public Routes */}
    <Route element={<PublicLayout />}>
      <Route path="/" element={<LandingPage />} />
      <Route path="/services/enrollment" element={<EnrollmentPage />} />
      <Route path="/services/premium-calculator" element={<PublicPremiumCalculatorPage />} />
      <Route path="/services/policy-comparison" element={<PolicyComparisonPage />} />
      <Route path="/services/policy-details" element={<PolicyDetailsPage />} />
      <Route path="/services/claims" element={<PublicClaimsPage />} />
      <Route path="/services/accident-assistance" element={<AccidentAssistancePage />} />
      <Route path="/settings/llm" element={<LLMSettingsPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/roles" element={<RoleSelectionPage />} />
      <Route path="/login" element={<LoginPage />} />
    </Route>

    {/* Protected Routes */}
    <Route element={<ProtectedRoute />}>
      {/* Customer Portal (Secondary) */}
      <Route element={<RoleRoute allowedRoles={['customer']} />}>
        <Route path="/customer" element={<CustomerLayout />}>
          <Route index element={<CustomerDashboard />} />
          <Route path="policies" element={<MyPolicies />} />
          <Route path="plans" element={<ExplorePlans />} />
          <Route path="calculator" element={<PremiumCalculator />} />
          <Route path="apply" element={<ApplicationForm />} />
          <Route path="claims" element={<ClaimsPage />} />
          <Route path="hospitals" element={<HospitalDirectory />} />
          <Route path="documents" element={<CustomerDocuments />} />
          <Route path="support" element={<SupportPage />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="profile" element={<CustomerProfile />} />
        </Route>
      </Route>

      {/* System A: Hospital Workspace (Primary — NovaCare Hospital) */}
      <Route element={<RoleRoute allowedRoles={['hospital']} />}>
        <Route path="/hospital" element={<HospitalLayout />}>
          <Route index element={<HospitalDashboard />} />
          <Route path="patients" element={<HospitalPatients />} />
          <Route path="patients/:patientId" element={<PatientDetails />} />
          <Route path="bills" element={<HospitalBills />} />
          <Route path="verification" element={<PatientVerification />} />
          <Route path="bulk-verification" element={<BulkVerification />} />
          <Route path="pre-authorization" element={<PreAuthorizationPage />} />
          <Route path="claims" element={<HospitalClaims />} />
          <Route path="documents" element={<HospitalDocuments />} />
          <Route path="communication" element={<InsuranceCommunication />} />
          <Route path="notifications" element={<HospitalNotifications />} />
          <Route path="reports" element={<HospitalReports />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="profile" element={<HospitalProfile />} />
        </Route>
      </Route>

      {/* System B: Insurance Company Workspace (Primary — MediSure AI) */}
      <Route element={<RoleRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="customers" element={<CustomerManagement />} />
          <Route path="policies" element={<PolicyManagement />} />
          <Route path="applications" element={<ApplicationsAdmin />} />
          <Route path="hospital-requests" element={<HospitalRequestsPage />} />
          <Route path="claims" element={<ClaimsAdministration />} />
          <Route path="pre-authorizations" element={<PreAuthAdmin />} />
          <Route path="fraud-alerts" element={<FraudAlertsPage />} />
          <Route path="hospitals" element={<HospitalNetworkAdmin />} />
          <Route path="corporates" element={<CorporateAccountsAdmin />} />
          <Route path="agents" element={<AgentMonitoring />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      {/* Corporate Client Portal (Secondary) */}
      <Route element={<RoleRoute allowedRoles={['corporate']} />}>
        <Route path="/corporate" element={<CorporateLayout />}>
          <Route index element={<CorporateDashboard />} />
          <Route path="policies" element={<GroupPolicies />} />
          <Route path="employees" element={<EmployeeManagement />} />
          <Route path="reports" element={<GroupPolicies />} />
          <Route path="account" element={<GroupPolicies />} />
          <Route path="assistant" element={<AssistantPage />} />
        </Route>
      </Route>
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);
