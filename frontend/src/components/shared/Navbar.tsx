import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, Sparkles, X, ChevronDown } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

const SERVICE_MENU = [
  { label: 'New Insurance Assistance', to: '/services/enrollment', desc: 'Explore plans by need' },
  { label: 'Smart Premium Calculator', to: '/services/premium-calculator', desc: 'Live estimate & breakdown' },
  { label: 'Policy Comparison', to: '/services/policy-comparison', desc: 'Compare side-by-side' },
  { label: 'Existing Policy Explanation', to: '/services/policy-details', desc: 'Upload & understand terms' },
  { label: 'Claims Assistance', to: '/services/claims', desc: 'Cashless & reimbursement' },
  { label: 'Accident Assistance', to: '/services/accident-assistance', desc: 'Emergency coverage guide' },
];

export const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [servicesOpen, setServicesOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  React.useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSectionLink = (hash: string) => {
    setMobileOpen(false);
    setServicesOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      setTimeout(() => {
        const el = document.querySelector(hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-all duration-200',
        scrolled
          ? 'border-b border-brand-border bg-white/95 shadow-sm backdrop-blur-md'
          : 'border-b border-transparent bg-white/85 backdrop-blur-md',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => {
            setMobileOpen(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="shrink-0"
        >
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          <button
            type="button"
            onClick={() => handleSectionLink('#home')}
            className={cn(
              'rounded-lg px-3 py-2 text-xs font-semibold transition-colors',
              location.pathname === '/'
                ? 'text-brand-navy hover:bg-slate-100'
                : 'text-brand-muted hover:bg-slate-100 hover:text-brand-navy',
            )}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('#about')}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-brand-muted transition-colors hover:bg-slate-100 hover:text-brand-navy"
          >
            About Us
          </button>

          {/* Features & Services Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setServicesOpen((o) => !o)}
              className={cn(
                'inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold transition-colors',
                location.pathname.startsWith('/services')
                  ? 'bg-blue-50 text-brand-blue'
                  : 'text-brand-muted hover:bg-slate-100 hover:text-brand-navy',
              )}
              aria-expanded={servicesOpen}
            >
              Features
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform', servicesOpen && 'rotate-180')}
              />
            </button>

            {servicesOpen && (
              <div className="absolute left-0 top-full mt-2 w-72 rounded-2xl border border-brand-border bg-white p-2 shadow-dropdown animate-fade-in">
                <button
                  type="button"
                  onClick={() => handleSectionLink('#features')}
                  className="mb-1 flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-brand-muted hover:bg-slate-50"
                >
                  All Features Overview
                  <span className="text-brand-blue">View</span>
                </button>
                <div className="space-y-0.5">
                  {SERVICE_MENU.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setServicesOpen(false)}
                      className={cn(
                        'block rounded-xl px-3 py-2 transition-colors hover:bg-blue-50/70',
                        location.pathname === item.to && 'bg-blue-50',
                      )}
                    >
                      <div className="text-xs font-semibold text-brand-navy">{item.label}</div>
                      <div className="text-[11px] text-brand-muted">{item.desc}</div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleSectionLink('#how-it-works')}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-brand-muted transition-colors hover:bg-slate-100 hover:text-brand-navy"
          >
            How It Works
          </button>
          <Link
            to="/assistant"
            className={cn(
              'rounded-lg px-3 py-2 text-xs font-semibold transition-colors',
              location.pathname === '/assistant'
                ? 'bg-blue-50 text-brand-blue'
                : 'text-brand-muted hover:bg-slate-100 hover:text-brand-navy',
            )}
          >
            AI Assistant
          </Link>
          <Link
            to="/contact"
            className={cn(
              'rounded-lg px-3 py-2 text-xs font-semibold transition-colors',
              location.pathname === '/contact'
                ? 'bg-blue-50 text-brand-blue'
                : 'text-brand-muted hover:bg-slate-100 hover:text-brand-navy',
            )}
          >
            Contact Us
          </Link>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-xs font-semibold text-brand-muted hover:text-brand-navy"
          >
            <Link to="/settings/llm">AI Settings</Link>
          </Button>
          <Button
            asChild
            size="sm"
            className="ai-gradient-blue-teal border-0 text-white shadow-sm hover:opacity-95"
          >
            <Link to="/assistant">
              <Sparkles className="h-3.5 w-3.5" />
              Try AI Assistant
            </Link>
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          className="rounded-lg p-2 text-brand-navy hover:bg-slate-100 lg:hidden"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-brand-border bg-white px-4 py-4 shadow-dropdown lg:hidden animate-fade-in">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => handleSectionLink('#home')}
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-brand-navy hover:bg-slate-50"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#about')}
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-brand-navy hover:bg-slate-50"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#features')}
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-brand-navy hover:bg-slate-50"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('#how-it-works')}
              className="block w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-brand-navy hover:bg-slate-50"
            >
              How It Works
            </button>
            <Link
              to="/assistant"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-navy hover:bg-slate-50"
            >
              AI Assistant
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-navy hover:bg-slate-50"
            >
              Contact Us
            </Link>
            <Link
              to="/settings/llm"
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-brand-muted hover:bg-slate-50"
            >
              Optional AI Settings (BYOK)
            </Link>
          </div>

          <div className="mt-3 border-t border-brand-border pt-3">
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-wider text-brand-muted">
              Insurance Services
            </p>
            <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {SERVICE_MENU.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-brand-navy hover:bg-blue-50"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <Button
              asChild
              className="ai-gradient-blue-teal w-full border-0 text-white"
              size="lg"
            >
              <Link to="/assistant" onClick={() => setMobileOpen(false)}>
                <Sparkles className="h-4 w-4" />
                Try AI Assistant
              </Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
};
