import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Ambulance,
  ArrowRight,
  BookOpen,
  Bot,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSearch,
  GitCompare,
  Mail,
  MessageSquare,
  Phone,
  ShieldPlus,
  Sparkles,
  Share2,
} from 'lucide-react';
import { HeroSection } from '@/components/public/HeroSection';
import { MultiAgentArchitecture } from '@/components/public/MultiAgentArchitecture';
import { FeatureCard } from '@/components/shared/FeatureCard';
import { ContactForm } from '@/components/shared/ContactForm';
import { Button } from '@/components/ui/button';

const FEATURES = [
  {
    icon: ShieldPlus,
    title: 'New Insurance Assistance',
    description:
      'Explore health insurance options tailored to your age, family size, budget, and preferred coverage limits.',
    accent: 'blue' as const,
    prompt: 'I want to explore health insurance plans for my family.',
    actionLabel: 'Explore with AI',
  },
  {
    icon: Calculator,
    title: 'Smart Premium Calculator',
    description:
      'Estimate annual and multi-year premiums instantly and understand the exact factors influencing the cost.',
    accent: 'teal' as const,
    prompt: 'Calculate my estimated health insurance premium for a family of 4 with 10 lakh coverage.',
    actionLabel: 'Estimate Premium',
  },
  {
    icon: GitCompare,
    title: 'Policy Comparison',
    description:
      'Compare multiple health insurance plans side-by-side across benefits, waiting periods, co-pay, and exclusions.',
    accent: 'navy' as const,
    prompt: 'Compare Family Shield Plus vs Prime Restore Max.',
    actionLabel: 'Compare Plans',
  },
  {
    icon: FileSearch,
    title: 'Existing Policy Assistance',
    description:
      'Understand your existing policy details, validity period, remaining balance, benefits, and sub-limits.',
    accent: 'blue' as const,
    prompt: 'Explain my existing insurance policy details and validity.',
    actionLabel: 'Explain My Policy',
  },
  {
    icon: BookOpen,
    title: 'Coverage Explanation',
    description:
      'Translate waiting periods, room rent caps, exclusions, co-payments, and deductibles into simple everyday language.',
    accent: 'teal' as const,
    prompt: 'Explain waiting periods, co-payments, deductibles, and exclusions in simple language.',
    actionLabel: 'Simplify Terms',
  },
  {
    icon: ClipboardCheck,
    title: 'Claims Assistance',
    description:
      'Get step-by-step guidance for cashless pre-authorization and reimbursement claims with document checklists.',
    accent: 'navy' as const,
    prompt: 'Guide me through cashless and reimbursement health insurance claims.',
    actionLabel: 'Get Claim Steps',
  },
  {
    icon: Ambulance,
    title: 'Accident Assistance',
    description:
      'Learn about emergency hospitalization, Day-1 accidental injury coverage, MLC/FIR records, and claim procedures.',
    accent: 'blue' as const,
    prompt: 'What should I do for an accident-related hospitalization and insurance claim?',
    actionLabel: 'Accident Guidance',
  },
  {
    icon: Clock,
    title: '24/7 AI Assistance',
    description:
      'Ask follow-up questions anytime through our public conversational AI chatbot — no registration or login required.',
    accent: 'teal' as const,
    prompt: 'Hello! What health insurance questions can you help me answer?',
    actionLabel: 'Start Chatting',
  },
];

const ABOUT_HIGHLIGHTS = [
  'Easy insurance exploration',
  'Intelligent policy comparisons',
  'Simplified premium calculations',
  'Understandable policy explanations',
  'Claims guidance & checklists',
  'Conversational AI assistance',
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Ask',
    subtitle: 'Natural Conversation',
    description:
      'Visitors simply describe their insurance question or requirement in plain language through the MediSure AI chatbot.',
    icon: MessageSquare,
    color: 'bg-blue-50 text-brand-blue border-blue-200',
  },
  {
    step: '02',
    title: 'Analyze',
    subtitle: 'Intelligent Routing',
    description:
      'The Coordinator Agent identifies intent and delegates tasks to the right specialized insurance AI agents behind the scenes.',
    icon: Bot,
    color: 'bg-teal-50 text-brand-teal border-teal-200',
  },
  {
    step: '03',
    title: 'Assist',
    subtitle: 'Structured Solutions',
    description:
      'Agents collaborate and deliver a clear, structured response with tables, breakdowns, checklists, and follow-up suggestions.',
    icon: Sparkles,
    color: 'bg-slate-100 text-brand-navy border-slate-300',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const openAssistantWithPrompt = (prompt: string) => {
    navigate(`/assistant?prompt=${encodeURIComponent(prompt)}`);
  };

  const scrollToFeatures = () => {
    const el = document.getElementById('features');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-brand-surface">
      {/* B. Hero Section */}
      <HeroSection onExploreFeatures={scrollToFeatures} />

      {/* C. About Us */}
      <section id="about" className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                About MediSure AI
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
                Making Health Insurance Easier for Everyone.
              </h2>
              <p className="text-sm leading-relaxed text-brand-muted sm:text-base">
                Health insurance documents are often dense, confusing, and spread across dozens of
                webpages. MediSure AI brings everything into one intelligent, open conversation —
                powered by specialized AI agents that research, calculate, compare, and explain
                coverage in plain language.
              </p>
              <p className="text-sm leading-relaxed text-brand-muted">
                No sign-in walls, no complicated forms required to get started. Just ask a question
                and receive structured, actionable insurance guidance immediately.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="grid gap-3 sm:grid-cols-2">
                {ABOUT_HIGHLIGHTS.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-2xl border border-brand-border bg-brand-surface p-4 shadow-sm transition-colors hover:border-blue-200 hover:bg-white"
                  >
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-brand-teal">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <span className="text-xs font-bold text-brand-navy sm:text-sm">{item}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 px-5 py-3.5 text-xs text-brand-navy">
                <span>Prefer interactive tools alongside chat?</span>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/services/premium-calculator"
                    className="font-bold text-brand-blue hover:underline"
                  >
                    Premium Calculator →
                  </Link>
                  <Link
                    to="/services/policy-comparison"
                    className="font-bold text-brand-teal hover:underline"
                  >
                    Compare Plans →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. Features Section */}
      <section id="features" className="border-t border-brand-border bg-brand-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-blue">
              Platform Capabilities
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
              Everything You Need to Navigate Health Insurance
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-base">
              Click any capability below to launch the MediSure AI Assistant with a ready-to-use
              prompt, or explore the dedicated interactive tools.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => (
              <FeatureCard
                key={feat.title}
                icon={feat.icon}
                title={feat.title}
                description={feat.description}
                accent={feat.accent}
                actionLabel={feat.actionLabel}
                onAction={() => openAssistantWithPrompt(feat.prompt)}
              />
            ))}
          </div>

          {/* Quick Interactive Tools Strip */}
          <div className="mt-10 rounded-2xl border border-brand-border bg-white p-5 shadow-card">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-teal">
                  Interactive Service Tools
                </p>
                <p className="text-sm font-bold text-brand-navy">
                  Launch standalone calculators, comparison matrices, and claim checklists
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Explore Plans', to: '/services/enrollment' },
                  { label: 'Calculator', to: '/services/premium-calculator' },
                  { label: 'Comparison', to: '/services/policy-comparison' },
                  { label: 'Policy Details', to: '/services/policy-details' },
                  { label: 'Claims', to: '/services/claims' },
                  { label: 'Accident Guide', to: '/services/accident-assistance' },
                ].map((tool) => (
                  <Link
                    key={tool.to}
                    to={tool.to}
                    className="rounded-lg border border-brand-border bg-brand-surface px-3 py-1.5 text-xs font-semibold text-brand-navy transition-colors hover:border-brand-blue hover:bg-blue-50 hover:text-brand-blue"
                  >
                    {tool.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E. How It Works */}
      <section id="how-it-works" className="border-t border-brand-border bg-brand-surface py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-teal">
              How It Works
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-navy sm:text-4xl">
              Simple Questions. Intelligent Solutions.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-brand-muted sm:text-base">
              Three streamlined steps from your everyday question to a structured, easy-to-follow
              health insurance answer.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative flex flex-col rounded-2xl border border-brand-border bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${item.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-3xl font-extrabold tracking-tight text-slate-200">
                      {item.step}
                    </span>
                  </div>
                  <p className="mt-5 text-[11px] font-bold uppercase tracking-wider text-brand-blue">
                    Step {idx + 1} – {item.title}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-brand-navy">{item.subtitle}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. Multi-Agent Architecture Introduction */}
      <MultiAgentArchitecture />

      {/* G. AI Assistant CTA Section */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="ai-gradient relative overflow-hidden rounded-3xl px-6 py-12 text-center text-white shadow-card-hover sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl"
            />
            <div className="relative mx-auto max-w-2xl space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-teal-100">
                <Sparkles className="h-3.5 w-3.5" />
                Always Open • No Account Needed
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Have an Insurance Question?
              </h2>
              <p className="text-sm leading-relaxed text-blue-100 sm:text-base">
                Whether you are choosing a new policy, calculating premiums, or understanding your
                existing coverage, our AI assistant is ready to help.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button
                  asChild
                  size="lg"
                  className="bg-white px-7 text-brand-navy shadow-md hover:bg-blue-50"
                >
                  <Link to="/assistant">
                    Chat With MediSure AI
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                  className="border border-white/25 text-white hover:bg-white/10 hover:text-white"
                >
                  <Link to="/services/premium-calculator">Try Premium Calculator</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* H. Contact Us Section */}
      <section id="contact" className="border-t border-brand-border bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-blue">
                Contact Us
              </span>
              <h2 className="text-3xl font-extrabold tracking-tight text-brand-navy">
                Get in Touch With MediSure AI
              </h2>
              <p className="text-sm leading-relaxed text-brand-muted">
                Have feedback about our multi-agent assistant, need help exploring a health plan,
                or want to learn about backend integration? Send us a message below.
              </p>

              <div className="space-y-3 pt-2 text-xs">
                <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-brand-surface p-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-brand-blue">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-bold text-brand-navy">Email (Placeholder)</p>
                    <p className="text-brand-muted">hello@medisure-ai.example</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-brand-surface p-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-brand-teal">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-bold text-brand-navy">Phone (Placeholder)</p>
                    <p className="text-brand-muted">+91 1800-000-0123 (Mon–Sat, 9 AM – 7 PM)</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-brand-border bg-brand-surface p-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-brand-navy">
                    <Share2 className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-bold text-brand-navy">Social Channels (Placeholder)</p>
                    <p className="text-brand-muted">LinkedIn • X / Twitter • GitHub • YouTube</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-brand-border bg-brand-surface p-6 shadow-card sm:p-8">
                <ContactForm compact />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
