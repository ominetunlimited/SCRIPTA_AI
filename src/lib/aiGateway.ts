// Optional Bring-Your-Own-Key (BYO) AI Provider Gateway.
// Keys live ONLY in the user's browser localStorage and are never transmitted
// anywhere except directly to the selected provider when the user invokes it.

export type AIProviderId = "local" | "openai" | "gemini" | "anthropic" | "ollama";

export interface AIConfig {
  provider: AIProviderId;
  apiKey: string;
  model: string;
  endpoint: string; // used by ollama / custom OpenAI-compatible endpoints
}

export const AI_PROVIDER_META: Record<
  AIProviderId,
  { label: string; defaultModel: string; defaultEndpoint: string; keyHint: string; needsKey: boolean }
> = {
  local: {
    label: "On-Device Engines (Default)",
    defaultModel: "scripta-deterministic-v1",
    defaultEndpoint: "",
    keyHint: "No API key needed — 100% private",
    needsKey: false,
  },
  openai: {
    label: "OpenAI",
    defaultModel: "gpt-4o-mini",
    defaultEndpoint: "https://api.openai.com/v1/chat/completions",
    keyHint: "sk-…",
    needsKey: true,
  },
  gemini: {
    label: "Google Gemini",
    defaultModel: "gemini-2.5-flash",
    defaultEndpoint: "https://generativelanguage.googleapis.com/v1beta/models",
    keyHint: "AIza…",
    needsKey: true,
  },
  anthropic: {
    label: "Anthropic Claude",
    defaultModel: "claude-3-5-sonnet-latest",
    defaultEndpoint: "https://api.anthropic.com/v1/messages",
    keyHint: "sk-ant-…",
    needsKey: true,
  },
  ollama: {
    label: "Ollama / Local OpenAI-Compatible",
    defaultModel: "llama3.2",
    defaultEndpoint: "http://localhost:11434/v1/chat/completions",
    keyHint: "Optional bearer token",
    needsKey: false,
  },
};

const AI_KEY = "scripta:ai-config:v1";

export const DEFAULT_AI_CONFIG: AIConfig = {
  provider: "local",
  apiKey: "",
  model: AI_PROVIDER_META.local.defaultModel,
  endpoint: "",
};

export function loadAIConfig(): AIConfig {
  try {
    const raw = localStorage.getItem(AI_KEY);
    if (!raw) return DEFAULT_AI_CONFIG;
    const p = JSON.parse(raw) as Partial<AIConfig>;
    if (!p.provider || !(p.provider in AI_PROVIDER_META)) return DEFAULT_AI_CONFIG;
    return {
      provider: p.provider,
      apiKey: typeof p.apiKey === "string" ? p.apiKey : "",
      model: typeof p.model === "string" && p.model ? p.model : AI_PROVIDER_META[p.provider].defaultModel,
      endpoint: typeof p.endpoint === "string" ? p.endpoint : AI_PROVIDER_META[p.provider].defaultEndpoint,
    };
  } catch {
    return DEFAULT_AI_CONFIG;
  }
}

export function saveAIConfig(cfg: AIConfig): void {
  try {
    localStorage.setItem(AI_KEY, JSON.stringify(cfg));
  } catch {
    /* ignore quota errors */
  }
}

export function isLiveAIReady(cfg: AIConfig, online: boolean): boolean {
  if (cfg.provider === "local") return false;
  if (cfg.provider === "ollama") return true;
  if (!online) return false;
  return cfg.apiKey.trim().length > 6;
}

export interface AIResponse {
  text: string;
  model: string;
  provider: AIProviderId;
}

export async function callAIProvider(
  cfg: AIConfig,
  systemPrompt: string,
  userPrompt: string,
): Promise<AIResponse> {
  const model = cfg.model || AI_PROVIDER_META[cfg.provider].defaultModel;

  if (cfg.provider === "openai" || cfg.provider === "ollama") {
    const url = (cfg.endpoint || AI_PROVIDER_META[cfg.provider].defaultEndpoint).trim();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (cfg.apiKey.trim()) headers.Authorization = "Bearer " + cfg.apiKey.trim();
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.4,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Provider HTTP ${res.status}: ${(await res.text()).slice(0, 180)}`);
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    if (!text) throw new Error("Empty response from provider.");
    return { text: String(text).trim(), model, provider: cfg.provider };
  }

  if (cfg.provider === "gemini") {
    const url = `${AI_PROVIDER_META.gemini.defaultEndpoint}/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey.trim())}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.4 },
      }),
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}: ${(await res.text()).slice(0, 180)}`);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Empty response from Gemini.");
    return { text: String(text).trim(), model, provider: cfg.provider };
  }

  if (cfg.provider === "anthropic") {
    const res = await fetch(AI_PROVIDER_META.anthropic.defaultEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": cfg.apiKey.trim(),
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model,
        max_tokens: 1024,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
    if (!res.ok) throw new Error(`Anthropic HTTP ${res.status}: ${(await res.text()).slice(0, 180)}`);
    const data = await res.json();
    const text = data?.content?.[0]?.text;
    if (!text) throw new Error("Empty response from Anthropic.");
    return { text: String(text).trim(), model, provider: cfg.provider };
  }

  throw new Error("On-device mode does not invoke a remote provider.");
}
