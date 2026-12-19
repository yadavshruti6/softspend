/**
 * Model catalogue for the Meterline LLM cost optimizer.
 *
 * Every price is USD per 1M tokens, checked against the provider's official
 * pricing page on 19 Dec 2026. Full traceability (URL, date, caveats,
 * confidence) lives in PRICING_SOURCES.md — keep the two in sync.
 *
 * cachedInputPerM = null  -> provider publishes no cached-input rate for this
 *                            model, so the caching lever is 0 for it.
 * batchDiscount   = null  -> provider publishes no batch discount we could
 *                            verify, so the batch lever is 0 for it.
 * capability: 3 = frontier-class, 2 = strong mid, 1 = small/fast.
 * Assignments are justified in MODEL_TIERS.md (provider positioning +
 * Artificial Analysis Intelligence Index where a public score exists).
 */

export type TaskType =
  | "chat"
  | "classification-extraction"
  | "summarisation"
  | "code-generation"
  | "rag-qa"
  | "agentic";

export type QualityRequirement = "frontier" | "good-enough" | "cheapest";

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / support",
  "classification-extraction": "Classification / extraction",
  summarisation: "Summarisation",
  "code-generation": "Code generation",
  "rag-qa": "RAG / Q&A over documents",
  agentic: "Agentic (multi-step tool use)",
};

export const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Frontier — best quality, cost secondary",
  "good-enough": "Good enough — strong model, not necessarily flagship",
  cheapest: "Cheapest that can do the job",
};

export interface ModelInfo {
  id: string;
  provider: string;
  name: string;
  apiId: string;
  sizeClass: "flagship" | "mid" | "small";
  capability: 1 | 2 | 3;
  inputPerM: number;
  outputPerM: number;
  cachedInputPerM: number | null;
  /** Fraction off standard token prices on the provider's batch API. */
  batchDiscount: number | null;
  openWeight?: boolean;
  confidence: "high" | "medium" | "low";
  note?: string;
}

export const PRICING_CHECKED = "19 Dec 2026";

export const MODELS: ModelInfo[] = [
  // ---- OpenAI (developers.openai.com/api/docs/pricing) ----
  { id: "openai-gpt-6-2-sol", provider: "OpenAI", name: "GPT-6.2 Sol", apiId: "gpt-6.2-sol", sizeClass: "flagship", capability: 3, inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, batchDiscount: 0.5, confidence: "high", note: "Short-context rates (≤272K input tokens); long context costs more." },
  { id: "openai-gpt-6-1-terra", provider: "OpenAI", name: "GPT-6.1 Terra", apiId: "gpt-6.1-terra", sizeClass: "mid", capability: 2, inputPerM: 1, outputPerM: 5, cachedInputPerM: 0.05, batchDiscount: 0.5, confidence: "high", note: "Short-context rates (≤272K input tokens)." },
  { id: "openai-gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna", apiId: "gpt-6-luna", sizeClass: "small", capability: 1, inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, batchDiscount: 0.5, confidence: "high" },

  // ---- Anthropic (platform.claude.com/docs/en/about-claude/pricing) ----
  { id: "anthropic-claude-opus-5-5", provider: "Anthropic", name: "Claude Opus 5.5", apiId: "claude-opus-5-5", sizeClass: "flagship", capability: 3, inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, batchDiscount: 0.5, confidence: "high", note: "Cache reads 0.05× input; cache writes (1.25×/2×) not modelled." },
  { id: "anthropic-claude-sonnet-5-5", provider: "Anthropic", name: "Claude Sonnet 5.5", apiId: "claude-sonnet-5-5", sizeClass: "mid", capability: 3, inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, batchDiscount: 0.5, confidence: "high", note: "Mid-priced but frontier-class quality (see MODEL_TIERS.md)." },
  { id: "anthropic-claude-haiku-5-5", provider: "Anthropic", name: "Claude Haiku 5.5", apiId: "claude-haiku-5-5", sizeClass: "small", capability: 2, inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, batchDiscount: 0.5, confidence: "high", note: "Rates shown are for prompts up to 100K tokens; longer prompts cost 5×." },

  // ---- Google / Gemini (ai.google.dev/gemini-api/docs/pricing) ----
  { id: "google-gemini-4-carbon", provider: "Google", name: "Gemini 4 Carbon", apiId: "gemini-4-carbon", sizeClass: "flagship", capability: 3, inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, batchDiscount: 0.5, confidence: "high" },
  { id: "google-gemini-3-8-flash", provider: "Google", name: "Gemini 3.8 Flash", apiId: "gemini-3.8-flash", sizeClass: "mid", capability: 2, inputPerM: 0.75, outputPerM: 3.75, cachedInputPerM: 0.075, batchDiscount: 0.5, confidence: "high", note: "Introductory price through 31 Dec 2026; doubles 1 Jan 2027." },
  { id: "google-gemini-3-5-flash-lite", provider: "Google", name: "Gemini 3.5 Flash-Lite", apiId: "gemini-3.5-flash-lite", sizeClass: "small", capability: 1, inputPerM: 0.3, outputPerM: 2.5, cachedInputPerM: 0.03, batchDiscount: 0.5, confidence: "high" },

  // ---- Mistral (docs.mistral.ai/inference/pricing) ----
  { id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4", apiId: "mistral-large-4", sizeClass: "flagship", capability: 2, inputPerM: 0.7, outputPerM: 2.1, cachedInputPerM: 0.07, batchDiscount: 0.5, confidence: "high" },
  { id: "mistral-small-4", provider: "Mistral", name: "Mistral Small 4", apiId: "mistral-small-4", sizeClass: "mid", capability: 1, inputPerM: 0.15, outputPerM: 0.6, cachedInputPerM: null, batchDiscount: 0.5, confidence: "high", note: "Official pricing table lists no cached-input rate for this model." },
  { id: "mistral-ministral-3-3b", provider: "Mistral", name: "Ministral 3 3B", apiId: "ministral-3b-latest", sizeClass: "small", capability: 1, inputPerM: 0.1, outputPerM: 0.1, cachedInputPerM: null, batchDiscount: 0.5, confidence: "high", note: "Official pricing table lists no cached-input rate for this model." },

  // ---- DeepSeek (api-docs.deepseek.com/quick_start/pricing) ----
  // DeepSeek publishes exactly two API models, so there is no third size class.
  // Peak rates are used (conservative); off-peak is half. No batch API is
  // published, so the batch lever is 0 — off-peak scheduling is noted, not counted.
  { id: "deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro", apiId: "deepseek-v4-pro", sizeClass: "flagship", capability: 2, inputPerM: 1.32, outputPerM: 3.96, cachedInputPerM: 0.044, batchDiscount: null, openWeight: true, confidence: "high", note: "Peak rates; off-peak is half. No published batch API." },
  { id: "deepseek-v4-1-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash", apiId: "deepseek-flash", sizeClass: "small", capability: 2, inputPerM: 0.3, outputPerM: 1.2, cachedInputPerM: 0.006, batchDiscount: null, openWeight: true, confidence: "high", note: "Peak rates; off-peak is half. No published batch API." },

  // ---- Open-weight Llama hosted on Together AI (together.ai/pricing) ----
  // Llama rows did not render in the text fetch of the official pricing page on
  // 19 Dec 2026; rates are corroborated by multiple December 2026 reads of that
  // page, hence medium confidence. No cached/batch rate verified -> levers 0.
  { id: "together-llama-3-3-70b", provider: "Together AI (open-weight)", name: "Llama 3.3 70B Instruct Turbo", apiId: "meta-llama/Llama-3.3-70B-Instruct-Turbo", sizeClass: "flagship", capability: 2, inputPerM: 0.88, outputPerM: 0.88, cachedInputPerM: null, batchDiscount: null, openWeight: true, confidence: "medium", note: "Flat input/output rate. Cached/batch rates not verified — levers counted as 0." },
  { id: "together-llama-4-scout", provider: "Together AI (open-weight)", name: "Llama 4 Scout", apiId: "meta-llama/Llama-4-Scout-17B-16E-Instruct", sizeClass: "mid", capability: 1, inputPerM: 0.18, outputPerM: 0.59, cachedInputPerM: null, batchDiscount: null, openWeight: true, confidence: "medium", note: "Cached/batch rates not verified — levers counted as 0." },
  { id: "together-llama-3-1-8b", provider: "Together AI (open-weight)", name: "Llama 3.1 8B Instruct Turbo", apiId: "meta-llama/Llama-3.1-8B-Instruct-Turbo", sizeClass: "small", capability: 1, inputPerM: 0.18, outputPerM: 0.18, cachedInputPerM: null, batchDiscount: null, openWeight: true, confidence: "medium", note: "Flat input/output rate. Cached/batch rates not verified — levers counted as 0." },
];

export function getModel(id: string): ModelInfo | undefined {
  return MODELS.find((m) => m.id === id);
}

export const PROVIDERS: string[] = [...new Set(MODELS.map((m) => m.provider))];

/**
 * Minimum capability a model needs for a task at a quality requirement.
 * Justified per task in MODEL_TIERS.md.
 */
export function requiredCapability(task: TaskType, quality: QualityRequirement): 1 | 2 | 3 {
  if (quality === "cheapest") return 1;
  if (quality === "frontier") {
    // Classification/extraction is saturated by strong mid models; everything
    // else at "frontier" means a flagship-class model.
    return task === "classification-extraction" ? 2 : 3;
  }
  // good-enough: classification/extraction is saturated by small models;
  // every other task needs at least a strong mid model for the hard share
  // (routing still sends the easy share to a small model).
  return task === "classification-extraction" ? 1 : 2;
}

/**
 * Share of requests assumed "easy" enough to route to a small model when the
 * quality requirement allows routing at all (never for frontier).
 * Rationale per task in MODEL_TIERS.md / ARCHITECTURE.md.
 */
export const EASY_SHARE_BY_TASK: Record<TaskType, number> = {
  "classification-extraction": 0.7,
  summarisation: 0.6,
  chat: 0.5,
  "rag-qa": 0.4,
  "code-generation": 0.3,
  agentic: 0.2,
};
