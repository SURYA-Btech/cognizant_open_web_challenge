import React from 'react';
import {
  BarChart3,
  Building2,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  LayoutDashboard,
  MessageSquareCode,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PortalLayout, type NavItem } from './PortalLayout';

const HOSPITAL_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/hospital', icon: LayoutDashboard, end: true },
  { label: 'Patient Verification', to: '/hospital/verification', icon: ShieldCheck },
  { label: 'Bulk Verification', to: '/hospital/bulk-verification', icon: FileSpreadsheet },
  { label: 'Cashless Pre-Auth', to: '/hospital/pre-authorization', icon: ClipboardCheck },
  { label: 'Claims', to: '/hospital/claims', icon: FileCheck2 },
  { label: 'Insurance Communication', to: '/hospital/communication', icon: MessageSquareCode },
  { label: 'Reports', to: '/hospital/reports', icon: BarChart3 },
  { label: 'AI Assistant', to: '/hospital/assistant', icon: Sparkles },
  { label: 'Hospital Profile', to: '/hospital/profile', icon: Building2 },
];

export const HospitalLayout: React.FC = () => (
  <PortalLayout navItems={HOSPITAL_NAV} portalTitle="Hospital Portal" />
);
