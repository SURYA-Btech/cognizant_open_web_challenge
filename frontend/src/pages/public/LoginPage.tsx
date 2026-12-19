import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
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

export const LoginPage: React.FC = () => {
  const [params] = useSearchParams();
  const roleParam = (params.get('role') as UserRole | null) ?? 'customer';
  const nextPath = params.get('next');
  const navigate = useNavigate();
  const { login } = useAuth();
  const { toast } = useToast();

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    ['customer', 'hospital', 'admin', 'corporate'].includes(roleParam) ? roleParam : 'customer',
  );
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [forgotNotice, setForgotNotice] = useState(false);

  const defaultDemo = DEMO_ACCOUNTS.find((a) => a.role === selectedRole) ?? DEMO_ACCOUNTS[0];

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
        description: `Redirecting to ${ROLE_LABELS[loggedUser.role]} Portal.`,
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
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        to="/roles"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-brand-navy"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to role selection
      </Link>

      <div className="grid gap-8 lg:grid-cols-5">
        <Card className="p-6 sm:p-8 lg:col-span-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-brand-navy">Sign In</h1>
              <p className="mt-1 text-xs text-brand-muted">
                Access your {ROLE_LABELS[selectedRole]} workspace.
              </p>
            </div>
            <Badge variant="teal">{ROLE_LABELS[selectedRole]}</Badge>
          </div>

          {authError && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          {forgotNotice && (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-brand-navy">
              Password reset requests are handled by the backend authentication service. In demo mode,
              select any fictional account on the right.
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="identifier">Email or User ID</Label>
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
                Remember me on this browser
              </label>
              <button
                type="button"
                onClick={() => setForgotNotice((n) => !n)}
                className="font-semibold text-brand-blue hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Signing in...' : 'Sign In to Portal'}
            </Button>
          </form>

          <p className="mt-5 flex items-center gap-1.5 text-[11px] text-brand-muted">
            <ShieldCheck className="h-4 w-4 text-brand-teal shrink-0" />
            Frontend role checks guide UI behavior only. Production authorization must be enforced by the FastAPI backend.
          </p>
        </Card>

        {API_CONFIG.enableDemoLogin && (
          <Card className="p-6 lg:col-span-2 bg-slate-50/60">
            <h2 className="text-sm font-extrabold text-brand-navy">Demo Login Accounts</h2>
            <p className="mt-1 text-[11px] text-brand-muted">
              Click any fictional account to auto-fill credentials (password: <code>Password@123</code>).
            </p>
            <div className="mt-4 space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => handleSelectDemo(acc.role)}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition-all ${
                    selectedRole === acc.role
                      ? 'border-brand-blue bg-white shadow-sm ring-2 ring-brand-blue/15'
                      : 'border-brand-border bg-white/70 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-brand-navy">{acc.label}</span>
                    {selectedRole === acc.role && <Badge variant="blue">Selected</Badge>}
                  </div>
                  <p className="mt-1 font-semibold text-brand-text">{acc.name}</p>
                  <p className="text-[11px] text-brand-muted">{acc.subtitle}</p>
                  <p className="mt-1 truncate font-mono text-[10px] text-brand-blue">
                    {acc.identifier}
                  </p>
                </button>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
