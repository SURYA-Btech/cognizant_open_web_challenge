import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, Shield, User } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const PRIMARY_WORKSPACES = [
  {
    role: 'hospital',
    title: 'Hospital Workspace',
    org: 'NovaCare Hospital',
    badge: 'System A • Primary',
    description: 'Manage patients, hospital bills, bulk verification, and cashless requests via your Hospital AI Agent.',
    icon: Building2,
    tone: 'bg-teal-50 text-teal-700',
    border: 'border-teal-200 hover:border-teal-400',
    btnClass: 'bg-gradient-to-r from-[#0A4D68] to-[#0D9488] text-white hover:opacity-95',
  },
  {
    role: 'admin',
    title: 'Insurance Company Workspace',
    org: 'MediSure AI HQ',
    badge: 'System B • Primary',
    description: 'Review incoming hospital requests, approve flagged claims, monitor 7 AI agents, and investigate fraud alerts.',
    icon: Shield,
    tone: 'bg-blue-50 text-[#0A1F44]',
    border: 'border-blue-200 hover:border-brand-blue',
    btnClass: 'bg-gradient-to-r from-[#0A1F44] to-[#2563EB] text-white hover:opacity-95',
  },
];

const SECONDARY_WORKSPACES = [
  {
    role: 'customer',
    title: 'Customer Portal',
    badge: 'Policyholder',
    description: 'Explore plans, calculate estimates, manage family policies, submit claims, and find network hospitals.',
    icon: User,
    tone: 'bg-blue-50 text-brand-blue',
  },
  {
    role: 'corporate',
    title: 'Corporate Portal',
    badge: 'HR Group Benefits',
    description: 'Manage employee enrollments, dependents, renewal schedules, and privacy-safe aggregated claims summaries.',
    icon: Briefcase,
    tone: 'bg-amber-50 text-status-warning',
  },
];

export const RoleSelectionPage: React.FC = () => (
  <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
    <div className="mx-auto max-w-2xl text-center mb-10">
      <Badge variant="navy" className="mb-3">Independent Organization Entry</Badge>
      <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy">
        Choose a Workspace to Sign In
      </h1>
      <p className="mt-2 text-sm text-brand-muted">
        Each workspace represents a separate login experience with its own branding, permissions,
        and AI assistant. In production, the backend enforces authentication and authorization.
      </p>
    </div>

    <div className="grid gap-5 md:grid-cols-2 mb-8">
      {PRIMARY_WORKSPACES.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.role} className={`flex flex-col p-6 border-2 transition-all hover:shadow-card-hover ${item.border}`}>
            <div className="flex items-start justify-between gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.tone}`}>
                <Icon className="h-6 w-6" />
              </div>
              <Badge variant={item.role === 'hospital' ? 'teal' : 'navy'}>{item.badge}</Badge>
            </div>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-brand-muted">{item.org}</p>
            <h2 className="text-xl font-extrabold text-brand-navy">{item.title}</h2>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-brand-muted">{item.description}</p>
            <Button asChild className={`mt-5 w-full ${item.btnClass}`}>
              <Link to={`/login?role=${item.role}`}>
                Sign In to {item.title}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Card>
        );
      })}
    </div>

    <p className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-3">
      Optional Secondary Portals
    </p>
    <div className="grid gap-4 sm:grid-cols-2">
      {SECONDARY_WORKSPACES.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.role} className="flex flex-col p-5 transition-all hover:shadow-card-hover">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-brand-navy">{item.title}</h3>
                  <Badge variant="default" className="mt-0.5 text-[10px]">{item.badge}</Badge>
                </div>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link to={`/login?role=${item.role}`}>
                  Open
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
            <p className="mt-3 text-xs text-brand-muted">{item.description}</p>
          </Card>
        );
      })}
    </div>
  </div>
);
