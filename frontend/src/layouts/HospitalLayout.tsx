import React from 'react';
import {
  Bell,
  Building2,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  MessageSquareCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { PortalLayout, type NavItem } from './PortalLayout';

const HOSPITAL_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/hospital', icon: LayoutDashboard, end: true },
  { label: 'Patients', to: '/hospital/patients', icon: Users },
  { label: 'Hospital Bills', to: '/hospital/bills', icon: Receipt },
  { label: 'Insurance Verification', to: '/hospital/verification', icon: ShieldCheck },
  { label: 'Bulk Verification', to: '/hospital/bulk-verification', icon: FileSpreadsheet },
  { label: 'Cashless Requests', to: '/hospital/pre-authorization', icon: ClipboardCheck },
  { label: 'Claims', to: '/hospital/claims', icon: FileCheck2 },
  { label: 'Medical Documents', to: '/hospital/documents', icon: FileText },
  { label: 'Hospital AI Assistant', to: '/hospital/assistant', icon: Sparkles },
  { label: 'Agent Communication', to: '/hospital/communication', icon: MessageSquareCode },
  { label: 'Notifications', to: '/hospital/notifications', icon: Bell },
  { label: 'Profile', to: '/hospital/profile', icon: Building2 },
];

export const HospitalLayout: React.FC = () => (
  <PortalLayout
    navItems={HOSPITAL_NAV}
    portalTitle="NovaCare Hospital"
    brandSubtitle="Hospital Management System"
    themeVariant="hospital"
  />
);
