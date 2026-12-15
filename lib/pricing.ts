/**
 * Model catalogue. Every price is USD per 1M tokens, standard tier,
 * checked 2026-12-15 against the official page in `sourceUrl`.
 * See PRICING_SOURCES.md for the full audit trail and caveats
 * (long-context surcharges, peak/off-peak bands, preview status).
 */

export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google"
  | "Mistral"
  | "DeepSeek"
  | "Meta (via Together)";

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement = "frontier" | "good-enough" | "cheapest";

/** 3 = frontier, 2 = strong mid-tier, 1 = small/fast. See MODEL_TIERS.md. */
export type Tier = 1 | 2 | 3;

export interface ModelPrice {
  id: string;
  provider: Provider;
  name: string;
  /** Position in the provider's own line-up. */
  slot: "flagship" | "mid" | "smallest";
  inputPer1M: number;
  outputPer1M: number;
  /** Price for a repeated prefix served from cache; null = no published cache rate. */
  cacheReadPer1M: number | null;
  /** One-off price to write the prefix into cache; null = no separate write charge published. */
  cacheWritePer1M: number | null;
  /** Fraction off list price on the provider's batch/async API; 0 = no batch discount. */
  batchDiscount: number;
  /** Quality tier per task type. Defended in MODEL_TIERS.md. */
  tiers: Record<TaskType, Tier>;
  sourceUrl: string;
  note?: string;
}

const t = (chat: Tier, classification: Tier, summarisation: Tier, code: Tier, rag: Tier, agentic: Tier): Record<TaskType, Tier> =>
  ({ chat, classification, summarisation, code, rag, agentic });

export const MODELS: ModelPrice[] = [
  // ---- OpenAI — https://developers.openai.com/api/docs/pricing
  { id: "gpt-5.5", provider: "OpenAI", name: "GPT-5.5", slot: "flagship", inputPer1M: 5, outputPer1M: 30, cacheReadPer1M: 0.5, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(3, 3, 3, 3, 3, 3), sourceUrl: "https://developers.openai.com/api/docs/pricing", note: "Prompts over 272k input tokens bill at roughly 2x input / 1.5x output; engine uses standard short-context rates." },
  { id: "gpt-5.4-mini", provider: "OpenAI", name: "GPT-5.4 mini", slot: "mid", inputPer1M: 0.75, outputPer1M: 4.5, cacheReadPer1M: 0.075, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(2, 2, 2, 2, 2, 2), sourceUrl: "https://developers.openai.com/api/docs/pricing" },
  { id: "gpt-5.4-nano", provider: "OpenAI", name: "GPT-5.4 nano", slot: "smallest", inputPer1M: 0.2, outputPer1M: 1.25, cacheReadPer1M: 0.02, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(1, 2, 1, 1, 1, 1), sourceUrl: "https://developers.openai.com/api/docs/pricing" },

  // ---- Anthropic — https://platform.claude.com/docs/en/about-claude/pricing
  { id: "claude-opus-5-5", provider: "Anthropic", name: "Claude Opus 5.5", slot: "flagship", inputPer1M: 4, outputPer1M: 20, cacheReadPer1M: 0.2, cacheWritePer1M: 5, batchDiscount: 0.5, tiers: t(3, 3, 3, 3, 3, 3), sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", note: "Cache write shown is the 5-minute rate (1.25x input); 1-hour write is 2x input." },
  { id: "claude-sonnet-5-5", provider: "Anthropic", name: "Claude Sonnet 5.5", slot: "mid", inputPer1M: 2, outputPer1M: 10, cacheReadPer1M: 0.1, cacheWritePer1M: 2.5, batchDiscount: 0.5, tiers: t(3, 3, 3, 3, 3, 2), sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", note: "Cache write shown is the 5-minute rate (1.25x input)." },
  { id: "claude-haiku-5-5", provider: "Anthropic", name: "Claude Haiku 5.5", slot: "smallest", inputPer1M: 0.1, outputPer1M: 0.5, cacheReadPer1M: 0.01, cacheWritePer1M: 0.125, batchDiscount: 0.5, tiers: t(2, 2, 2, 1, 2, 1), sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", note: "Rate shown is for prompts up to 100k tokens; longer prompts re-price at $0.50 / $2.50." },

  // ---- Google — https://ai.google.dev/gemini-api/docs/pricing
  { id: "gemini-3.1-pro", provider: "Google", name: "Gemini 3.1 Pro (preview)", slot: "flagship", inputPer1M: 2, outputPer1M: 12, cacheReadPer1M: 0.2, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(3, 3, 3, 3, 3, 3), sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", note: "Preview model. Prompts over 200k tokens: $4 / $18. Explicit cache storage billed per hour is not modelled." },
  { id: "gemini-3.8-flash", provider: "Google", name: "Gemini 3.8 Flash", slot: "mid", inputPer1M: 0.75, outputPer1M: 3.75, cacheReadPer1M: 0.075, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(2, 3, 3, 2, 3, 2), sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", note: "Introductory rate through 2026-12-31; listed to double on 2027-01-01. Re-check before quoting January bills." },
  { id: "gemini-2.5-flash-lite", provider: "Google", name: "Gemini 2.5 Flash-Lite", slot: "smallest", inputPer1M: 0.1, outputPer1M: 0.4, cacheReadPer1M: 0.01, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(1, 2, 2, 1, 2, 1), sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing" },

  // ---- Mistral — https://docs.mistral.ai/inference/pricing
  { id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4", slot: "flagship", inputPer1M: 0.7, outputPer1M: 2.1, cacheReadPer1M: 0.07, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(2, 3, 3, 2, 3, 2), sourceUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "mistral-small-4", provider: "Mistral", name: "Mistral Small 4", slot: "mid", inputPer1M: 0.15, outputPer1M: 0.6, cacheReadPer1M: 0.015, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(2, 2, 2, 2, 2, 1), sourceUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "ministral-3-3b", provider: "Mistral", name: "Ministral 3 3B", slot: "smallest", inputPer1M: 0.1, outputPer1M: 0.1, cacheReadPer1M: 0.01, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(1, 2, 1, 1, 1, 1), sourceUrl: "https://docs.mistral.ai/inference/pricing" },

  // ---- DeepSeek — https://api-docs.deepseek.com/quick_start/pricing
  // DeepSeek's direct API lists only two models; off-peak rates are used and
  // labelled, because peak is exactly 2x and would flatter the savings.
  { id: "deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro (off-peak)", slot: "flagship", inputPer1M: 0.66, outputPer1M: 1.98, cacheReadPer1M: 0.022, cacheWritePer1M: null, batchDiscount: 0, tiers: t(3, 3, 3, 3, 3, 2), sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing", note: "Peak hours (01:00-04:00, 06:00-10:00 UTC Mon-Fri) are exactly 2x. No batch API discount published." },
  { id: "deepseek-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash (off-peak)", slot: "mid", inputPer1M: 0.15, outputPer1M: 0.6, cacheReadPer1M: 0.003, cacheWritePer1M: null, batchDiscount: 0, tiers: t(2, 3, 3, 2, 2, 2), sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing", note: "Also DeepSeek's smallest/cheapest direct-API model; peak is exactly 2x. Caching is on by default." },

  // ---- Meta Llama, hosted by Together — https://www.together.ai/pricing
  { id: "llama-3.3-70b-turbo", provider: "Meta (via Together)", name: "Llama 3.3 70B Turbo", slot: "flagship", inputPer1M: 0.88, outputPer1M: 0.88, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(2, 2, 2, 2, 2, 1), sourceUrl: "https://www.together.ai/pricing", note: "No published prompt-cache rate; engine claims no caching saving here." },
  { id: "llama-4-maverick", provider: "Meta (via Together)", name: "Llama 4 Maverick", slot: "mid", inputPer1M: 0.27, outputPer1M: 0.85, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(2, 2, 2, 2, 2, 1), sourceUrl: "https://www.together.ai/pricing", note: "No published prompt-cache rate." },
  { id: "llama-3.1-8b-turbo", provider: "Meta (via Together)", name: "Llama 3.1 8B Turbo", slot: "smallest", inputPer1M: 0.18, outputPer1M: 0.18, cacheReadPer1M: null, cacheWritePer1M: null, batchDiscount: 0.5, tiers: t(1, 2, 1, 1, 1, 1), sourceUrl: "https://www.together.ai/pricing", note: "No published prompt-cache rate." },
];

export const modelById = (id: string): ModelPrice => {
  const m = MODELS.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model id: ${id}`);
  return m;
};

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / support assistant",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A over documents",
  agentic: "Agentic / multi-step",
};

/** Minimum tier a quality requirement demands for a task. */
export function requiredTier(q: QualityRequirement): Tier {
  return q === "frontier" ? 3 : q === "good-enough" ? 2 : 1;
}
