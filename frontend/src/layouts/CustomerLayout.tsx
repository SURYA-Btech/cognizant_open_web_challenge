import React from 'react';
import {
  Building2,
  Calculator,
  FileCheck2,
  FileText,
  FolderArchive,
  HelpCircle,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import { PortalLayout, type NavItem } from './PortalLayout';

const CUSTOMER_NAV: NavItem[] = [
  { label: 'Dashboard', to: '/customer', icon: LayoutDashboard, end: true },
  { label: 'My Policies', to: '/customer/policies', icon: ShieldCheck },
  { label: 'Explore Plans', to: '/customer/plans', icon: FileText },
  { label: 'Premium Calculator', to: '/customer/calculator', icon: Calculator },
  { label: 'Claims', to: '/customer/claims', icon: FileCheck2 },
  { label: 'Network Hospitals', to: '/customer/hospitals', icon: Building2 },
  { label: 'Documents', to: '/customer/documents', icon: FolderArchive },
  { label: 'Support', to: '/customer/support', icon: HelpCircle },
  { label: 'AI Assistant', to: '/customer/assistant', icon: Sparkles },
  { label: 'Profile', to: '/customer/profile', icon: UserCircle2 },
];

export const CustomerLayout: React.FC = () => (
  <PortalLayout navItems={CUSTOMER_NAV} portalTitle="Customer Portal" />
);
