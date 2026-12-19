import React from 'react';
import {
  BarChart3,
  Briefcase,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { PortalLayout, type NavItem } from './PortalLayout';

const CORPORATE_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/corporate', icon: LayoutDashboard, end: true },
  { label: 'Group Policies', to: '/corporate/policies', icon: ShieldCheck },
  { label: 'Employees', to: '/corporate/employees', icon: Users },
  { label: 'HR Reports', to: '/corporate/reports', icon: BarChart3 },
  { label: 'Account Info', to: '/corporate/account', icon: Briefcase },
  { label: 'AI Assistant', to: '/corporate/assistant', icon: Sparkles },
];

export const CorporateLayout: React.FC = () => (
  <PortalLayout navItems={CORPORATE_NAV} portalTitle="Corporate Client Portal" />
);
