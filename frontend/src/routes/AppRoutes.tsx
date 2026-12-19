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
import { PatientVerification } from '@/pages/hospital/PatientVerification';
import { BulkVerification } from '@/pages/hospital/BulkVerification';
import { PreAuthorizationPage } from '@/pages/hospital/PreAuthorization';
import { HospitalClaims } from '@/pages/hospital/HospitalClaims';
import { InsuranceCommunication } from '@/pages/hospital/InsuranceCommunication';
import { HospitalProfile, HospitalReports } from '@/pages/hospital/HospitalReports';

import { AdminDashboard } from '@/pages/admin/AdminDashboard';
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
    {/* Public Routes */}
    <Route element={<PublicLayout />}>
      <Route path="/" element={<LandingPage />} />
      <Route path="/roles" element={<RoleSelectionPage />} />
      <Route path="/login" element={<LoginPage />} />
    </Route>

    {/* Protected Routes */}
    <Route element={<ProtectedRoute />}>
      {/* Customer Portal */}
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

      {/* Hospital Portal */}
      <Route element={<RoleRoute allowedRoles={['hospital']} />}>
        <Route path="/hospital" element={<HospitalLayout />}>
          <Route index element={<HospitalDashboard />} />
          <Route path="verification" element={<PatientVerification />} />
          <Route path="bulk-verification" element={<BulkVerification />} />
          <Route path="pre-authorization" element={<PreAuthorizationPage />} />
          <Route path="claims" element={<HospitalClaims />} />
          <Route path="communication" element={<InsuranceCommunication />} />
          <Route path="reports" element={<HospitalReports />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="profile" element={<HospitalProfile />} />
        </Route>
      </Route>

      {/* Insurance Admin Portal */}
      <Route element={<RoleRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="customers" element={<CustomerManagement />} />
          <Route path="policies" element={<PolicyManagement />} />
          <Route path="applications" element={<ApplicationsAdmin />} />
          <Route path="claims" element={<ClaimsAdministration />} />
          <Route path="pre-authorizations" element={<PreAuthAdmin />} />
          <Route path="hospitals" element={<HospitalNetworkAdmin />} />
          <Route path="corporates" element={<CorporateAccountsAdmin />} />
          <Route path="agents" element={<AgentMonitoring />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="settings" element={<AdminSettingsPage />} />
        </Route>
      </Route>

      {/* Corporate Client Portal */}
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
