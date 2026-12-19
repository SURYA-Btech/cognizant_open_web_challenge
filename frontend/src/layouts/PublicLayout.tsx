import React from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_HOME_PATHS } from '@/utils/constants';

export const PublicLayout: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const links = [
    { label: 'Home', href: '/#home' },
    { label: 'Insurance Plans', href: '/#plans' },
    { label: 'Network Hospitals', href: '/#network' },
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Contact', href: '/#contact' },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-brand-surface">
      <header className="sticky top-0 z-40 border-b border-brand-border bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" onClick={() => setMobileOpen(false)}>
            <Logo />
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-xs font-semibold text-brand-muted transition-colors hover:text-brand-navy"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {isAuthenticated && user ? (
              <Button asChild variant="navy" size="sm">
                <Link to={ROLE_HOME_PATHS[user.role]}>Open Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="outline" size="sm">
                  <Link to="/roles">Sign In</Link>
                </Button>
                <Button asChild variant="default" size="sm">
                  <Link to="/login?role=customer">Get a Quote</Link>
                </Button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-lg p-2 text-brand-text hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-brand-border bg-white px-4 py-4 md:hidden space-y-2">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-brand-text hover:bg-slate-50"
              >
                {l.label}
              </a>
            ))}
            <div className="flex gap-2 pt-2">
              <Button asChild variant="outline" className="flex-1">
                <Link to="/roles" onClick={() => setMobileOpen(false)}>
                  Sign In
                </Link>
              </Button>
              <Button asChild className="flex-1">
                <Link to="/login?role=customer" onClick={() => setMobileOpen(false)}>
                  Get a Quote
                </Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer id="contact" className="bg-brand-navy text-blue-100">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2 space-y-3">
              <Logo dark />
              <p className="max-w-md text-xs leading-relaxed text-blue-200">
                Intelligent Health Insurance, Simplified. A multi-agent health insurance frontend
                demonstrating connected customer, hospital, insurer, and corporate workflows.
              </p>
              <p className="text-[11px] text-blue-300">
                Prototype Notice: Uses fictional mock data and simulated API responses for demonstration.
                Does not represent real insurance underwriting or regulatory approvals.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Portals</h4>
              <ul className="mt-3 space-y-2 text-xs text-blue-200">
                <li><Link to="/login?role=customer" className="hover:text-white">Customer Portal</Link></li>
                <li><Link to="/login?role=hospital" className="hover:text-white">Hospital Portal</Link></li>
                <li><Link to="/login?role=admin" className="hover:text-white">Insurance Admin</Link></li>
                <li><Link to="/login?role=corporate" className="hover:text-white">Corporate Client</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white">Contact (Demo)</h4>
              <ul className="mt-3 space-y-2 text-xs text-blue-200">
                <li>Support: support@medisure-demo.example</li>
                <li>Hospital TPA Desk: tpa@medisure-demo.example</li>
                <li>Helpline: 1800-000-0123 (Illustrative)</li>
                <li>Bengaluru • Mumbai • Chennai • Delhi NCR</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] text-blue-300">
            <span>© 2026 MediSure AI Platform Demo. Built for educational demonstration.</span>
            <span>Intelligent Health Insurance, Simplified.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
