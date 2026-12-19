import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, Save, Trash2 } from 'lucide-react';
import { usePlans } from '@/hooks/usePolicies';
import { policyService } from '@/services/api/policyService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import { FileUploadDropzone } from '@/components/forms/FileUploadDropzone';
import { useToast } from '@/context/ToastContext';
import { INDIAN_CITIES } from '@/utils/constants';
import { formatINR } from '@/utils/currency';

const STEPS = [
  'Personal Info',
  'Family Members',
  'Select Plan',
  'Coverage & Add-ons',
  'Documents',
  'Review & Consent',
  'Submitted',
];

export const ApplicationForm: React.FC = () => {
  const [params] = useSearchParams();
  const { data: plans = [] } = usePlans();
  const { toast } = useToast();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [refNumber, setRefNumber] = useState('');

  const [applicantName, setApplicantName] = useState('Surya Narayanan');
  const [email, setEmail] = useState('surya.narayanan@example.com');
  const [phone, setPhone] = useState('+91 98450 22101');
  const [dob, setDob] = useState('1990-04-12');
  const [city, setCity] = useState('Bengaluru');

  const [familyMembers, setFamilyMembers] = useState([
    { name: 'Priya Narayanan', relation: 'Spouse', age: 34 },
  ]);
  const [planId, setPlanId] = useState(params.get('plan') || 'PLAN-FAM-01');
  const [coverageAmount, setCoverageAmount] = useState(Number(params.get('coverage')) || 1000000);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [documents, setDocuments] = useState<string[]>(['Sample_ID_Proof.pdf']);
  const [consent, setConsent] = useState(false);

  const selectedPlan = plans.find((p) => p.id === planId) ?? plans[0];

  const estimatedPremium = selectedPlan
    ? selectedPlan.startingPremiumAnnual +
      addonIds.reduce(
        (sum, id) => sum + (selectedPlan.addons.find((a) => a.id === id)?.annualPrice ?? 0),
        0,
      )
    : Number(params.get('premium')) || 18000;

  const handleSaveDraft = () => {
    toast({
      title: 'Draft saved locally',
      description: 'Application draft kept for this session (no medical files stored).',
      variant: 'info',
    });
  };

  const handleNext = () => {
    if (step === 0 && (!applicantName.trim() || !email.includes('@') || phone.length < 8)) {
      toast({ title: 'Check personal details', description: 'Provide valid name, email, and phone.', variant: 'error' });
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = async () => {
    if (!consent) {
      toast({ title: 'Consent required', description: 'Please confirm the declaration checkbox.', variant: 'warning' });
      return;
    }
    setSubmitting(true);
    try {
      const created = await policyService.submitApplication({
        applicantName,
        email,
        phone,
        dob,
        city,
        planId: selectedPlan?.id ?? planId,
        planName: selectedPlan?.name ?? 'MediSure Plan',
        coverageAmount,
        addonIds,
        familyMembers,
        documents,
        estimatedPremium,
      });
      setRefNumber(created.referenceNumber);
      setStep(6);
      toast({
        title: 'Application submitted',
        description: `Reference ${created.referenceNumber} created (mock workflow).`,
        variant: 'success',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-extrabold text-brand-navy">Insurance Application</h2>
          <p className="text-xs text-brand-muted">
            Complete the 7-step application using fictional details for demonstration.
          </p>
        </div>
        {step < 6 && (
          <Button variant="outline" size="sm" onClick={handleSaveDraft}>
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </Button>
        )}
      </div>

      {/* Step Progress */}
      <div className="overflow-x-auto pb-1">
        <div className="flex min-w-[600px] items-center justify-between">
          {STEPS.map((label, idx) => (
            <div key={label} className="flex flex-1 items-center">
              <div className="flex flex-col items-center">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                    idx < step
                      ? 'bg-status-success text-white'
                      : idx === step
                        ? 'bg-brand-blue text-white ring-4 ring-blue-100'
                        : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {idx < step ? '✓' : idx + 1}
                </span>
                <span className="mt-1 whitespace-nowrap text-[10px] font-semibold text-brand-muted">
                  {label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={`mx-2 h-0.5 flex-1 ${idx < step ? 'bg-status-success' : 'bg-slate-200'}`}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            Step {step + 1}: {STEPS[step]}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input value={applicantName} onChange={(e) => setApplicantName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Email Address</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Phone Number</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Date of Birth</Label>
                <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>City</Label>
                <Select value={city} onChange={(e) => setCity(e.target.value)}>
                  {INDIAN_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </Select>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-3">
              {familyMembers.map((fm, idx) => (
                <div key={idx} className="grid items-end gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-7">
                  <div className="sm:col-span-3 space-y-1">
                    <Label>Member Name</Label>
                    <Input
                      value={fm.name}
                      onChange={(e) =>
                        setFamilyMembers((prev) =>
                          prev.map((m, i) => (i === idx ? { ...m, name: e.target.value } : m)),
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <Label>Relation</Label>
                    <Select
                      value={fm.relation}
                      onChange={(e) =>
                        setFamilyMembers((prev) =>
                          prev.map((m, i) => (i === idx ? { ...m, relation: e.target.value } : m)),
                        )
                      }
                    >
                      <option>Spouse</option>
                      <option>Son</option>
                      <option>Daughter</option>
                      <option>Father</option>
                      <option>Mother</option>
                    </Select>
                  </div>
                  <div className="sm:col-span-1 space-y-1">
                    <Label>Age</Label>
                    <Input
                      type="number"
                      value={fm.age}
                      onChange={(e) =>
                        setFamilyMembers((prev) =>
                          prev.map((m, i) => (i === idx ? { ...m, age: Number(e.target.value) } : m)),
                        )
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => setFamilyMembers((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove member"
                  >
                    <Trash2 className="h-4 w-4 text-status-error" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setFamilyMembers((prev) => [...prev, { name: '', relation: 'Son', age: 8 }])
                }
              >
                <Plus className="h-3.5 w-3.5" />
                Add Family Member
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {plans.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPlanId(p.id);
                    setCoverageAmount(p.defaultCoverage);
                    setAddonIds([]);
                  }}
                  className={`rounded-xl border p-4 text-left text-xs transition-all ${
                    planId === p.id
                      ? 'border-brand-blue bg-blue-50/50 ring-2 ring-brand-blue/20'
                      : 'border-brand-border bg-white hover:bg-slate-50'
                  }`}
                >
                  <p className="font-bold text-brand-navy">{p.name}</p>
                  <p className="mt-0.5 text-[11px] text-brand-muted">{p.category}</p>
                  <p className="mt-2 font-extrabold text-brand-blue">
                    From {formatINR(p.startingPremiumAnnual)}/yr
                  </p>
                </button>
              ))}
            </div>
          )}

          {step === 3 && selectedPlan && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Sum Insured</Label>
                <Select
                  value={coverageAmount}
                  onChange={(e) => setCoverageAmount(Number(e.target.value))}
                >
                  {selectedPlan.coverageOptions.map((amt) => (
                    <option key={amt} value={amt}>
                      {formatINR(amt)}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Optional Add-ons</Label>
                {selectedPlan.addons.map((a) => (
                  <label
                    key={a.id}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-xs cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={addonIds.includes(a.id)}
                      onChange={() =>
                        setAddonIds((prev) =>
                          prev.includes(a.id) ? prev.filter((id) => id !== a.id) : [...prev, a.id],
                        )
                      }
                    />
                    <div className="flex-1">
                      <div className="flex justify-between font-bold">
                        <span>{a.name}</span>
                        <span className="text-brand-teal">{formatINR(a.annualPrice)}/yr</span>
                      </div>
                      <p className="text-[11px] text-brand-muted">{a.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <FileUploadDropzone
              label="Upload ID, Address Proof & Declaration"
              files={documents}
              onAddFiles={(names) => setDocuments((prev) => [...prev, ...names])}
              onRemoveFile={(idx) => setDocuments((prev) => prev.filter((_, i) => i !== idx))}
            />
          )}

          {step === 5 && (
            <div className="space-y-4 text-xs">
              <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-brand-muted">Applicant</p>
                  <p className="font-bold">{applicantName} ({city})</p>
                  <p className="text-brand-muted">{email} • {phone}</p>
                </div>
                <div>
                  <p className="text-brand-muted">Selected Plan</p>
                  <p className="font-bold text-brand-navy">{selectedPlan?.name}</p>
                  <p>Coverage: <strong>{formatINR(coverageAmount)}</strong></p>
                </div>
                <div>
                  <p className="text-brand-muted">Additional Members</p>
                  <p className="font-semibold">{familyMembers.length} member(s)</p>
                </div>
                <div>
                  <p className="text-brand-muted">Documents Attached</p>
                  <p className="font-semibold">{documents.join(', ') || 'None'}</p>
                </div>
              </div>
              <label className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/40 p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5"
                />
                <span>
                  I confirm that this application uses fictional demo data and understand that final
                  underwriting decisions are made by the authorized insurer backend.
                </span>
              </label>
            </div>
          )}

          {step === 6 && (
            <div className="py-6 text-center space-y-3">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-status-success">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-extrabold text-brand-navy">Application Submitted!</h3>
              <p className="text-xs text-brand-muted">
                Your demo application has been logged in session memory for underwriting review.
              </p>
              <div className="mx-auto w-fit rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 font-mono text-sm font-bold text-emerald-800">
                Reference: {refNumber}
              </div>
              <div className="flex justify-center gap-3 pt-3">
                <Button asChild variant="outline">
                  <Link to="/customer">Back to Dashboard</Link>
                </Button>
                <Button asChild>
                  <Link to="/customer/plans">Browse More Plans</Link>
                </Button>
              </div>
            </div>
          )}

          {step < 6 && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <Button
                variant="outline"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
              {step === 5 ? (
                <Button onClick={handleSubmit} disabled={submitting} variant="teal">
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  Next
                  <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
