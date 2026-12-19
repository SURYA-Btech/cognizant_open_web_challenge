import React from 'react';
import { Mail, MapPin, Phone, Share2 } from 'lucide-react';
import { ServicePageHeader } from '@/components/public/ServicePageHeader';
import { ContactForm } from '@/components/shared/ContactForm';

export const ContactPage: React.FC = () => (
  <div className="min-h-screen bg-brand-surface pb-16">
    <ServicePageHeader
      icon={Mail}
      eyebrow="Contact Us"
      title="We'd Love to Hear From You"
      description="Reach out with questions, feedback on MediSure AI's multi-agent assistant, or inquiries about connecting your Python AI backend."
      badge="Demo Contact Form"
      askPrompt="Hello! I have a question about MediSure AI and health insurance."
      askLabel="Ask AI Instead"
    />

    <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-card space-y-4">
            <h2 className="text-base font-extrabold text-brand-navy">Contact Details</h2>
            <p className="text-xs leading-relaxed text-brand-muted">
              For instant answers about health insurance plans, premiums, or claims, try our AI
              Assistant first. For other inquiries, use the details below (placeholders).
            </p>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-3 rounded-xl bg-brand-surface p-3.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                <div>
                  <p className="font-bold text-brand-navy">Email Address</p>
                  <p className="text-brand-muted">hello@medisure-ai.example</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-brand-surface p-3.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
                <div>
                  <p className="font-bold text-brand-navy">Support Line</p>
                  <p className="text-brand-muted">+91 1800-000-0123 (Placeholder)</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-brand-surface p-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-navy" />
                <div>
                  <p className="font-bold text-brand-navy">Locations</p>
                  <p className="text-brand-muted">Bengaluru • Mumbai • Chennai • Delhi NCR</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-brand-surface p-3.5">
                <Share2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
                <div>
                  <p className="font-bold text-brand-navy">Social Links (Placeholders)</p>
                  <p className="text-brand-muted">LinkedIn • X / Twitter • GitHub • YouTube</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-brand-border bg-white p-6 shadow-card sm:p-8">
            <h2 className="mb-4 text-base font-extrabold text-brand-navy">Send Us a Message</h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  </div>
);
