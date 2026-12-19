import React from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ServicePageHeader } from '@/components/public/ServicePageHeader';
import { Button } from '@/components/ui/button';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { LLM_PROVIDERS, llmConfigService } from '@/services/public/llmConfigService';
import type { LLMProviderId, LLMSessionConfig } from '@/services/public/types';
import { cn } from '@/utils/cn';

export const LLMSettingsPage: React.FC = () => {
  const [config, setConfig] = React.useState<LLMSessionConfig>(() => llmConfigService.getConfig());
  const [provider, setProvider] = React.useState<LLMProviderId>(config.provider);
  const [model, setModel] = React.useState(config.model);
  const [apiKeyInput, setApiKeyInput] = React.useState('');
  const [showKey, setShowKey] = React.useState(false);
  const [testing, setTesting] = React.useState(false);
  const [statusBanner, setStatusBanner] = React.useState<{
    kind: 'success' | 'error';
    message: string;
  } | null>(null);

  const activeProvider =
    LLM_PROVIDERS.find((p) => p.id === provider) ?? LLM_PROVIDERS[0];

  const handleProviderChange = (nextId: LLMProviderId) => {
    setProvider(nextId);
    const nextProvider = LLM_PROVIDERS.find((p) => p.id === nextId);
    if (nextProvider && nextProvider.models[0]) {
      setModel(nextProvider.models[0].id);
    }
    setStatusBanner(null);
  };

  const handleTest = async () => {
    setTesting(true);
    setStatusBanner(null);
    try {
      const result = await llmConfigService.testConnection(provider, model, apiKeyInput);
      setStatusBanner({
        kind: result.ok ? 'success' : 'error',
        message: result.message,
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = llmConfigService.saveSessionConfig(provider, model, apiKeyInput);
    setConfig(saved);
    setApiKeyInput('');
    setStatusBanner({
      kind: 'success',
      message: saved.hasApiKey
        ? `Session configuration saved for ${activeProvider.name} (${saved.model}).`
        : `Platform default model preference saved (${saved.model}). No API key required.`,
    });
  };

  const handleRemoveKey = () => {
    const reset = llmConfigService.removeApiKey();
    setConfig(reset);
    setProvider(reset.provider);
    setModel(reset.model);
    setApiKeyInput('');
    setStatusBanner({
      kind: 'success',
      message: 'API key removed. Reverted to the platform default model.',
    });
  };

  return (
    <div className="min-h-screen bg-brand-surface pb-16">
      <ServicePageHeader
        icon={Settings}
        eyebrow="Optional AI Configuration"
        title="Bring Your Own Key (BYOK) Settings"
        description="MediSure AI works immediately with the platform default model — providing your own API key is completely optional and strictly for advanced session customization."
        badge={config.mode === 'byok' ? 'BYOK Session Active' : 'Platform Default Active'}
      />

      <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {/* Default status banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50/70 p-4">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal" />
            <div className="text-xs">
              <p className="font-bold text-brand-navy">
                Active Mode:{' '}
                {config.mode === 'byok'
                  ? `Custom BYOK (${activeProvider.name} • ${config.model})`
                  : 'Platform-Configured Default Model (No Key Required)'}
              </p>
              <p className="mt-0.5 text-teal-900">
                Visitors never need an API key to chat, compare plans, or calculate premiums.
              </p>
            </div>
          </div>
          <Button asChild size="sm" variant="teal">
            <Link to="/assistant">
              <Sparkles className="h-3.5 w-3.5" />
              Back to Chat
            </Link>
          </Button>
        </div>

        {/* Form card */}
        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-brand-border bg-white p-6 shadow-card sm:p-8 space-y-6"
        >
          {/* Provider cards */}
          <div className="space-y-2.5">
            <Label>Select LLM Provider</Label>
            <div className="grid gap-3 sm:grid-cols-3">
              {LLM_PROVIDERS.map((p) => {
                const selected = provider === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleProviderChange(p.id)}
                    className={cn(
                      'flex flex-col items-start rounded-2xl border p-4 text-left transition-all',
                      selected
                        ? 'border-brand-blue bg-blue-50/70 ring-2 ring-brand-blue/15'
                        : 'border-brand-border bg-white hover:border-slate-300',
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-brand-navy">{p.name}</span>
                      {selected && <Badge variant="blue">Selected</Badge>}
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-brand-muted">
                      {p.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Model selection */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="llm-model">Model Selection</Label>
              <Select
                id="llm-model"
                value={model}
                onChange={(e) => setModel(e.target.value)}
              >
                {activeProvider.models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="llm-apikey">API Key (Optional)</Label>
              <div className="relative">
                <Input
                  id="llm-apikey"
                  type={showKey ? 'text' : 'password'}
                  value={apiKeyInput}
                  autoComplete="off"
                  placeholder={
                    config.hasApiKey && config.maskedKeyPreview
                      ? `Saved: ${config.maskedKeyPreview} (enter new to replace)`
                      : `e.g. ${activeProvider.keyPrefixHint}`
                  }
                  onChange={(e) => setApiKeyInput(e.target.value)}
                  className="pr-10 font-mono text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-brand-muted hover:bg-slate-100 hover:text-brand-navy"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          {statusBanner && (
            <div
              role="status"
              className={cn(
                'flex items-start gap-2.5 rounded-xl border p-3.5 text-xs',
                statusBanner.kind === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-red-200 bg-red-50 text-red-900',
              )}
            >
              {statusBanner.kind === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              )}
              <span>{statusBanner.message}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border pt-5">
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={testing}
                onClick={() => void handleTest()}
              >
                <KeyRound className="h-4 w-4" />
                {testing ? 'Testing...' : 'Test Connection'}
              </Button>
              {config.hasApiKey && (
                <Button
                  type="button"
                  variant="outline"
                  className="border-red-200 text-red-600 hover:bg-red-50"
                  onClick={handleRemoveKey}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove API Key
                </Button>
              )}
            </div>

            <Button type="submit" variant="navy">
              Save Session Configuration
            </Button>
          </div>
        </form>

        {/* Security guarantee */}
        <div className="flex items-start gap-3 rounded-2xl border border-brand-border bg-white p-5 text-xs text-brand-muted shadow-sm">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-brand-navy" />
          <div className="space-y-1">
            <p className="font-bold text-brand-navy">Security &amp; Privacy Notice</p>
            <p className="leading-relaxed">
              API keys are never hardcoded in frontend source code, printed in browser logs, passed
              in URLs, or exposed in public API responses. In this demo frontend, keys are stored
              temporarily in <code>sessionStorage</code> only for your active tab and cleared when
              you close the tab or click &ldquo;Remove API Key&rdquo;. In production, keys are
              transmitted over HTTPS directly to the Python backend vault.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
