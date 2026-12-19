import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  ArrowLeft,
  Briefcase,
  Building2,
  Eye,
  EyeOff,
  Loader2,
  Shield,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { z } from 'zod';
import type { UserRole } from '@/types/auth';
import { useAuth } from '@/hooks/useAuth';
import { DEMO_ACCOUNTS } from '@/services/mocks/mockData';
import { API_CONFIG, ROLE_HOME_PATHS, ROLE_LABELS } from '@/utils/constants';
import { loginSchema } from '@/utils/validation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/context/ToastContext';

type LoginFormValues = z.infer<typeof loginSchema>;

const WORKSPACE_BRANDING: Record<
  UserRole,
  {
    orgName: string;
    heading: string;
    subtitle: string;
    badgeText: string;
    badgeVariant: 'teal' | 'navy' | 'blue' | 'warning';
    panelClass: string;
    btnClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  hospital: {
    orgName: 'NovaCare Hospital',
    heading: 'Hospital Staff Sign In',
    subtitle: 'Independent hospital system. Nurses do not need insurance company credentials.',
    badgeText: 'System A • Hospital TPA',
    badgeVariant: 'teal',
    panelClass: 'bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white',
    btnClass: 'bg-gradient-to-r from-[#0A4D68] to-[#0D9488] text-white hover:opacity-95',
    icon: Building2,
  },
  admin: {
    orgName: 'MediSure AI Insurance Co.',
    heading: 'Insurance Internal Sign In',
    subtitle: 'Authorized MediSure AI employees: manage claims, hospital requests, and fraud alerts.',
    badgeText: 'System B • Enterprise HQ',
    badgeVariant: 'navy',
    panelClass: 'bg-gradient-to-br from-[#0A1F44] to-[#2563EB] text-white',
    btnClass: 'bg-gradient-to-r from-[#0A1F44] to-[#2563EB] text-white hover:opacity-95',
    icon: Shield,
  },
  customer: {
    orgName: 'MediSure AI Policyholder Portal',
    heading: 'Customer Sign In',
    subtitle: 'Manage health policies, track claims, and explore network hospitals.',
    badgeText: 'Policyholder',
    badgeVariant: 'blue',
    panelClass: 'bg-gradient-to-br from-[#1E40AF] to-[#0EA5E9] text-white',
    btnClass: 'bg-brand-blue text-white hover:bg-brand-blue-dark',
    icon: UserIcon,
  },
  corporate: {
    orgName: 'MediSure AI Corporate Benefits',
    heading: 'Corporate HR Sign In',
    subtitle: 'Manage group policies and employee enrollment with privacy-safe analytics.',
    badgeText: 'Corporate HR',
    badgeVariant: 'warning',
    panelClass: 'bg-gradient-to-br from-[#123B70] to-[#0F766E] text-white',
    btnClass: 'bg-brand-navy text-white hover:bg-brand-navy-dark',
    icon: Briefcase,
  },
};

export const LoginPage: React.FC = () => {
  const [params] = useSearchParams();
  const roleParam = (params.get('role') as UserRole | null) ?? 'hospital';
  const nextPath = params.get('next');
  const navigate = useNavigate();
  const { login } = useAuth();
  const { toast } = useToast();

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    ['customer', 'hospital', 'admin', 'corporate'].includes(roleParam) ? roleParam : 'hospital',
  );
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  const defaultDemo = DEMO_ACCOUNTS.find((a) => a.role === selectedRole) ?? DEMO_ACCOUNTS[0];
  const brand = WORKSPACE_BRANDING[selectedRole];
  const BrandIcon = brand.icon;

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: defaultDemo.identifier,
      password: defaultDemo.password,
      rememberMe: true,
    },
  });

  const handleSelectDemo = (role: UserRole) => {
    setSelectedRole(role);
    setAuthError(null);
    const acc = DEMO_ACCOUNTS.find((a) => a.role === role);
    if (acc) {
      setValue('identifier', acc.identifier);
      setValue('password', acc.password);
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setAuthError(null);
    try {
      const loggedUser = await login({
        identifier: values.identifier,
        password: values.password,
        role: selectedRole,
        rememberMe: values.rememberMe,
      });
      toast({
        title: `Signed in as ${loggedUser.name}`,
        description: `Opening ${ROLE_LABELS[loggedUser.role]} Workspace.`,
        variant: 'success',
      });
      if (nextPath && nextPath.startsWith(`/${loggedUser.role}`)) {
        navigate(nextPath);
      } else {
        navigate(ROLE_HOME_PATHS[loggedUser.role]);
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link
          to="/roles"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-brand-navy"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to workspace selection
        </Link>
        <Badge variant={API_CONFIG.useMocks ? 'warning' : 'success'}>
          {API_CONFIG.useMocks ? 'DEMO MODE — Fictional Credentials' : 'LIVE API MODE'}
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="overflow-hidden lg:col-span-3">
          {/* Organization-Specific Brand Header */}
          <div className={`p-6 ${brand.panelClass}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                  <BrandIcon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-white/80">
                    {brand.orgName}
                  </p>
                  <h1 className="text-xl font-extrabold tracking-tight text-white">
                    {brand.heading}
                  </h1>
                </div>
              </div>
              <Badge className="bg-white/20 text-white border-0">{brand.badgeText}</Badge>
            </div>
            <p className="mt-3 text-xs text-white/85">{brand.subtitle}</p>
          </div>

          <div className="p-6 sm:p-8">
            {authError && (
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {forgotNotice && (
              <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-brand-navy">
                Password reset is handled by the backend auth API (<code>POST /api/auth/login</code>). In demo mode, click any fictional account on the right.
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="identifier">Staff Email or User ID</Label>
                <Input
                  id="identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="name@example.com"
                  {...register('identifier')}
                />
                {errors.identifier && (
                  <p className="text-[11px] text-status-error">{errors.identifier.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    className="pr-10"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-brand-text"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-[11px] text-status-error">{errors.password.message}</p>
                )}
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-brand-muted cursor-pointer">
                  <input type="checkbox" className="rounded border-slate-300" {...register('rememberMe')} />
                  Remember session in this tab
                </label>
                <button
                  type="button"
                  onClick={() => setForgotNotice((n) => !n)}
                  className="font-semibold text-brand-blue hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              <Button type="submit" size="lg" className={`w-full ${brand.btnClass}`} disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? 'Signing in...' : 'Sign In to Portal'}
              </Button>
            </form>

            <p className="mt-5 flex items-center gap-1.5 text-[11px] text-brand-muted">
              <ShieldCheck className="h-4 w-4 text-brand-teal shrink-0" />
              Frontend role checks guide UI navigation only. Production authorization must be enforced by the backend server.
            </p>
          </div>
        </Card>

        {API_CONFIG.enableDemoLogin && (
          <Card className="p-5 lg:col-span-2 bg-slate-50/70">
            <h2 className="text-sm font-extrabold text-brand-navy">Switch Demo Organization</h2>
            <p className="mt-1 text-[11px] text-brand-muted">
              Click any fictional account to auto-fill credentials (password: <code>Password@123</code>).
            </p>
            <div className="mt-4 space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => {
                const isPrimary = acc.role === 'hospital' || acc.role === 'admin';
                return (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => handleSelectDemo(acc.role)}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition-all ${
                      selectedRole === acc.role
                        ? 'border-brand-blue bg-white shadow-sm ring-2 ring-brand-blue/15'
                        : 'border-brand-border bg-white/75 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-brand-navy">
                        {acc.role === 'hospital'
                          ? 'Hospital Staff (Primary)'
                          : acc.role === 'admin'
                            ? 'Insurance Staff (Primary)'
                            : acc.label}
                      </span>
                      {selectedRole === acc.role ? (
                        <Badge variant={acc.role === 'hospital' ? 'teal' : 'blue'}>Selected</Badge>
                      ) : isPrimary ? (
                        <Badge variant="default" className="text-[10px]">Core</Badge>
                      ) : null}
                    </div>
                    <p className="mt-1 font-semibold text-brand-text">{acc.name}</p>
                    <p className="text-[11px] text-brand-muted">{acc.subtitle}</p>
                    <p className="mt-1 truncate font-mono text-[10px] text-brand-blue">
                      {acc.identifier}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
