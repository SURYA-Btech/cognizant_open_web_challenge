import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck, X } from 'lucide-react';
import { Logo } from '@/components/common/Logo';

type LegalDoc = 'privacy' | 'terms' | null;

export const Footer: React.FC = () => {
  const [legalModal, setLegalModal] = React.useState<LegalDoc>(null);

  return (
    <footer className="bg-brand-navy text-blue-100">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <Logo dark />
            <p className="max-w-sm text-xs leading-relaxed text-blue-200/90">
              Healthcare Insurance, Simplified by Intelligence. A public multi-agent AI platform
              that helps everyone explore plans, estimate premiums, compare coverage, and navigate
              health insurance claims — with zero login required.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-teal-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Demonstration Mode — Sample data used for estimates
            </div>
          </div>

          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Navigation</h4>
            <ul className="mt-4 space-y-2.5 text-xs text-blue-200/90">
              <li>
                <Link to="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <a href="/#about" className="transition-colors hover:text-white">
                  About Us
                </a>
              </li>
              <li>
                <a href="/#how-it-works" className="transition-colors hover:text-white">
                  How It Works
                </a>
              </li>
              <li>
                <Link to="/assistant" className="transition-colors hover:text-white">
                  AI Assistant
                </Link>
              </li>
              <li>
                <Link to="/settings/llm" className="transition-colors hover:text-white">
                  AI Settings (BYOK)
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-white">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Core Services</h4>
            <ul className="mt-4 space-y-2.5 text-xs text-blue-200/90">
              <li>
                <Link to="/services/enrollment" className="transition-colors hover:text-white">
                  New Insurance Assistance
                </Link>
              </li>
              <li>
                <Link to="/services/premium-calculator" className="transition-colors hover:text-white">
                  Smart Premium Calculator
                </Link>
              </li>
              <li>
                <Link to="/services/policy-comparison" className="transition-colors hover:text-white">
                  Policy Comparison
                </Link>
              </li>
              <li>
                <Link to="/services/policy-details" className="transition-colors hover:text-white">
                  Existing Policy Explanation
                </Link>
              </li>
              <li>
                <Link to="/services/claims" className="transition-colors hover:text-white">
                  Claims Assistance
                </Link>
              </li>
              <li>
                <Link to="/services/accident-assistance" className="transition-colors hover:text-white">
                  Accident Assistance
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Contact Info</h4>
            <ul className="mt-4 space-y-3 text-xs text-blue-200/90">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                <span>hello@medisure-ai.example</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                <span>+91 1800-000-0123 (Placeholder)</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" />
                <span>Bengaluru • Mumbai • Chennai • Delhi NCR</span>
              </li>
            </ul>
            <p className="mt-4 text-[11px] leading-relaxed text-blue-300/80">
              Disclaimer: Information and estimates are for educational guidance only. Final
              underwriting, premiums, and claim approvals are determined solely by licensed insurers.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-[11px] text-blue-300 sm:flex-row sm:items-center">
          <span>© 2026 MediSure AI. Healthcare Insurance, Simplified by Intelligence.</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setLegalModal('privacy')}
              className="transition-colors hover:text-white"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setLegalModal('terms')}
              className="transition-colors hover:text-white"
            >
              Terms & Conditions
            </button>
          </div>
        </div>
      </div>

      {/* Lightweight legal modal */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy-dark/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl border border-brand-border bg-white p-6 text-brand-navy shadow-dropdown animate-fade-in">
            <div className="flex items-center justify-between border-b border-brand-border pb-3">
              <h3 className="text-base font-bold">
                {legalModal === 'privacy' ? 'Privacy Policy (Demo)' : 'Terms & Conditions (Demo)'}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="rounded-lg p-1 text-brand-muted hover:bg-slate-100 hover:text-brand-navy"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs leading-relaxed text-brand-muted">
              {legalModal === 'privacy' ? (
                <>
                  <p>
                    MediSure AI requires no user account, registration, or sign-in. Conversation
                    history is stored locally in your browser session storage and can be cleared at
                    any time using the "Clear Conversations" action.
                  </p>
                  <p>
                    In Demonstration Mode, uploaded policy files are processed locally for sample
                    metadata display only. Please do not upload sensitive personal or real medical
                    documents while operating in demo mode.
                  </p>
                  <p>
                    Optional BYOK API keys configured under <code>/settings/llm</code> are never
                    exposed in URLs, source code, or logs, and are kept solely for your active
                    browser session.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    MediSure AI is an educational and informational AI assistant platform designed
                    to help visitors understand health insurance concepts, compare sample policies,
                    and estimate illustrative premiums.
                  </p>
                  <p>
                    All premium estimates, coverage summaries, policy comparisons, and claim
                    checklists shown in Demonstration Mode are non-binding examples. Official
                    quotations, underwriting decisions, policy wordings, and claim approvals are
                    governed strictly by the respective insurance provider.
                  </p>
                </>
              )}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="rounded-lg bg-brand-navy px-4 py-2 text-xs font-semibold text-white hover:bg-brand-navy-light"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
