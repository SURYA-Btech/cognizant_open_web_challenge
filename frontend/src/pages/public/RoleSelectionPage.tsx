import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Building2, Shield, User } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const ROLES = [
  {
    role: 'customer',
    title: 'Customer',
    badge: 'Policyholder Portal',
    description: 'Explore plans, calculate estimates, manage family policies, submit claims, and find network hospitals.',
    icon: User,
    tone: 'bg-blue-50 text-brand-blue',
  },
  {
    role: 'hospital',
    title: 'Hospital',
    badge: 'TPA & Management',
    description: 'Verify individual or bulk patients, request cashless pre-authorization, and coordinate with insurer agents.',
    icon: Building2,
    tone: 'bg-teal-50 text-brand-teal',
  },
  {
    role: 'admin',
    title: 'Insurance Employee',
    badge: 'Enterprise Operations',
    description: 'Review claims, manage policies and hospital agreements, monitor multi-agent workflows, and inspect audit logs.',
    icon: Shield,
    tone: 'bg-brand-navy/10 text-brand-navy',
  },
  {
    role: 'corporate',
    title: 'Corporate Client',
    badge: 'HR Group Benefits',
    description: 'Manage employee enrollments, dependents, renewal schedules, and privacy-safe aggregated claims summaries.',
    icon: Briefcase,
    tone: 'bg-amber-50 text-status-warning',
  },
];

export const RoleSelectionPage: React.FC = () => (
  <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
    <div className="text-center max-w-2xl mx-auto mb-10">
      <Badge variant="navy" className="mb-3">Select Portal Experience</Badge>
      <h1 className="text-3xl font-extrabold tracking-tight text-brand-navy">
        Sign in to MediSure AI
      </h1>
      <p className="mt-2 text-sm text-brand-muted">
        Choose your role below to continue to the corresponding demo dashboard. Real authorization
        will be enforced by the FastAPI backend upon integration.
      </p>
    </div>

    <div className="grid gap-5 sm:grid-cols-2">
      {ROLES.map((item) => {
        const Icon = item.icon;
        return (
          <Card
            key={item.role}
            className="flex flex-col p-6 transition-all hover:shadow-card-hover hover:border-blue-200"
          >
            <div className="flex items-start justify-between gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.tone}`}>
                <Icon className="h-6 w-6" />
              </div>
              <Badge variant="default">{item.badge}</Badge>
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-brand-navy">{item.title}</h2>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-brand-muted">
              {item.description}
            </p>
            <Button asChild variant="default" className="mt-5 w-full">
              <Link to={`/login?role=${item.role}`}>
                Continue as {item.title}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </Card>
        );
      })}
    </div>
  </div>
);
