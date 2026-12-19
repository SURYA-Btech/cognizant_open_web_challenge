import type { LLMProviderId, LLMProviderOption, LLMSessionConfig } from './types';

const STORAGE_KEY = 'medisure_llm_session_config';
const EPHEMERAL_KEY_STORAGE = 'medisure_llm_session_key';

export const LLM_PROVIDERS: LLMProviderOption[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    description: 'Fast multimodal reasoning ideal for policy explanations & multi-agent orchestration.',
    keyPrefixHint: 'AIza...',
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Recommended)' },
      { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro' },
      { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash' },
    ],
  },
  {
    id: 'openai',
    name: 'OpenAI',
    description: 'Reliable structured JSON outputs for comparison tables and agent handoffs.',
    keyPrefixHint: 'sk-...',
    models: [
      { id: 'gpt-4o-mini', label: 'GPT-4o Mini (Fast)' },
      { id: 'gpt-4o', label: 'GPT-4o' },
      { id: 'o3-mini', label: 'o3-mini' },
    ],
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    description: 'Strong long-context comprehension for reading detailed insurance policy schedules.',
    keyPrefixHint: 'sk-ant-...',
    models: [
      { id: 'claude-3-7-sonnet', label: 'Claude 3.7 Sonnet' },
      { id: 'claude-3-5-haiku', label: 'Claude 3.5 Haiku (Fast)' },
      { id: 'claude-3-5-sonnet', label: 'Claude 3.5 Sonnet' },
    ],
  },
];

export const DEFAULT_LLM_CONFIG: LLMSessionConfig = {
  mode: 'platform',
  provider: 'gemini',
  model: 'gemini-2.5-flash',
  hasApiKey: false,
};

function maskKey(key: string): string {
  const trimmed = key.trim();
  if (trimmed.length <= 8) return '••••••••';
  return `${trimmed.slice(0, 4)}••••${trimmed.slice(-4)}`;
}

/**
 * BYOK session configuration manager.
 * IMPORTANT SECURITY GUARANTEE:
 * - Never writes API keys to console logs, URLs, or persistent localStorage.
 * - Uses sessionStorage only for temporary UI demonstration.
 * - In production, keys are posted strictly over HTTPS to the backend vault and never echoed back.
 */
export const llmConfigService = {
  getConfig(): LLMSessionConfig {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_LLM_CONFIG };
      const parsed = JSON.parse(raw) as LLMSessionConfig;
      return { ...DEFAULT_LLM_CONFIG, ...parsed };
    } catch {
      return { ...DEFAULT_LLM_CONFIG };
    }
  },

  saveSessionConfig(
    provider: LLMProviderId,
    model: string,
    rawApiKey?: string,
  ): LLMSessionConfig {
    const existing = this.getConfig();
    const trimmedKey = rawApiKey?.trim();
    if (trimmedKey) {
      sessionStorage.setItem(EPHEMERAL_KEY_STORAGE, trimmedKey);
    }
    const hasKey = Boolean(trimmedKey || sessionStorage.getItem(EPHEMERAL_KEY_STORAGE));
    const next: LLMSessionConfig = {
      mode: hasKey ? 'byok' : 'platform',
      provider,
      model,
      hasApiKey: hasKey,
      maskedKeyPreview: trimmedKey
        ? maskKey(trimmedKey)
        : existing.maskedKeyPreview,
      lastTestedAt: existing.lastTestedAt,
      lastTestStatus: existing.lastTestStatus,
      lastTestMessage: existing.lastTestMessage,
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  },

  removeApiKey(): LLMSessionConfig {
    sessionStorage.removeItem(EPHEMERAL_KEY_STORAGE);
    const next: LLMSessionConfig = {
      ...DEFAULT_LLM_CONFIG,
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  },

  async testConnection(
    provider: LLMProviderId,
    model: string,
    rawApiKey?: string,
  ): Promise<{ ok: boolean; message: string; testedAt: string }> {
    await new Promise((r) => setTimeout(r, 850));
    const keyToCheck = rawApiKey?.trim() || sessionStorage.getItem(EPHEMERAL_KEY_STORAGE) || '';
    const testedAt = new Date().toISOString();

    if (!keyToCheck) {
      return {
        ok: true,
        message: 'Platform default model is active (Demo Mode). No API key required.',
        testedAt,
      };
    }

    if (keyToCheck.length < 12) {
      return {
        ok: false,
        message: 'Key format looks too short. Please verify your provider API key and try again.',
        testedAt,
      };
    }

    const providerLabel = LLM_PROVIDERS.find((p) => p.id === provider)?.name ?? provider;
    return {
      ok: true,
      message: `Format validated for ${providerLabel} (${model}). Live key verification runs through your Python backend when connected.`,
      testedAt,
    };
  },
};
