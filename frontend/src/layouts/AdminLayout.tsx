import React from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  ClipboardCheck,
  FileCheck2,
  Inbox,
  LayoutDashboard,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { PortalLayout, type NavItem } from './PortalLayout';

const ADMIN_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Policies', to: '/admin/policies', icon: ShieldCheck },
  { label: 'Hospital Requests', to: '/admin/hospital-requests', icon: Inbox },
  { label: 'Claims', to: '/admin/claims', icon: FileCheck2 },
  { label: 'Claim Review', to: '/admin/pre-authorizations', icon: ClipboardCheck },
  { label: 'Fraud Alerts', to: '/admin/fraud-alerts', icon: ShieldAlert },
  { label: 'Hospital Network', to: '/admin/hospitals', icon: Building2 },
  { label: 'AI Agent Activity', to: '/admin/agents', icon: Activity },
  { label: 'Insurance AI Assistant', to: '/admin/assistant', icon: Sparkles },
  { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  { label: 'Notifications', to: '/admin/audit-logs', icon: Bell },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export const AdminLayout: React.FC = () => (
  <PortalLayout
    navItems={ADMIN_NAV}
    portalTitle="MediSure AI Insurance"
    brandSubtitle="Internal Operations & Claims"
    themeVariant="insurance"
  />
);
