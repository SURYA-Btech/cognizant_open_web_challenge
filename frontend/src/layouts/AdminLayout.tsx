import React from 'react';
import {
  Activity,
  BarChart3,
  Briefcase,
  Building2,
  ClipboardCheck,
  FileCheck2,
  FileSpreadsheet,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { PortalLayout, type NavItem } from './PortalLayout';

const ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Policies', to: '/admin/policies', icon: ShieldCheck },
  { label: 'Applications', to: '/admin/applications', icon: FileSpreadsheet },
  { label: 'Claims', to: '/admin/claims', icon: FileCheck2 },
  { label: 'Pre-Authorizations', to: '/admin/pre-authorizations', icon: ClipboardCheck },
  { label: 'Hospital Network', to: '/admin/hospitals', icon: Building2 },
  { label: 'Corporate Accounts', to: '/admin/corporates', icon: Briefcase },
  { label: 'Agent Monitoring', to: '/admin/agents', icon: Activity },
  { label: 'Reports', to: '/admin/reports', icon: BarChart3 },
  { label: 'Audit Logs', to: '/admin/audit-logs', icon: ScrollText },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export const AdminLayout: React.FC = () => (
  <PortalLayout navItems={ADMIN_NAV} portalTitle="Insurance Admin Portal" />
);
