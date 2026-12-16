import type { WorkloadLine } from "./engine";
import { MODELS, type QualityRequirement, type TaskType } from "./pricing";

/**
 * Shareable report links.
 *
 * Demo mode (no Supabase configured): the workload itself is encoded into
 * the URL slug (base64url JSON), so the link works with zero backend and
 * contains no email/company data by construction. With Supabase
 * configured, /api/leads stores the report and returns a short id; the
 * report page resolves either form. See ARCHITECTURE.md.
 */
export function encodeReport(lines: WorkloadLine[]): string {
  const json = JSON.stringify(lines);
  const b64 = typeof window === "undefined"
    ? Buffer.from(json, "utf8").toString("base64url")
    : btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return b64;
}

const TASK_TYPES: TaskType[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
const QUALITIES: QualityRequirement[] = ["frontier", "good-enough", "cheapest"];
const MODEL_IDS = new Set(MODELS.map((m) => m.id));

const finiteNonNegative = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;

/**
 * A report slug is user-controlled input (anyone can paste a crafted
 * base64 blob into /report/<id>), so every field is validated before the
 * engine sees it. One invalid line rejects the whole report (404)
 * instead of crashing the page or pricing a hallucinated model.
 */
function isValidLine(x: unknown): x is WorkloadLine {
  if (typeof x !== "object" || x === null) return false;
  const l = x as Record<string, unknown>;
  return (
    typeof l.id === "string" && l.id.length > 0 && l.id.length <= 80 &&
    typeof l.label === "string" && l.label.length <= 120 &&
    typeof l.modelId === "string" && MODEL_IDS.has(l.modelId) &&
    finiteNonNegative(l.requestsPerMonth) && (l.requestsPerMonth as number) <= 1e9 &&
    finiteNonNegative(l.avgInputTokens) && (l.avgInputTokens as number) <= 1e7 &&
    finiteNonNegative(l.avgOutputTokens) && (l.avgOutputTokens as number) <= 1e7 &&
    TASK_TYPES.includes(l.taskType as TaskType) &&
    QUALITIES.includes(l.quality as QualityRequirement) &&
    finiteNonNegative(l.repeatedPrefixShare) && (l.repeatedPrefixShare as number) <= 1 &&
    finiteNonNegative(l.batchableShare) && (l.batchableShare as number) <= 1
  );
}

export function decodeReport(id: string): WorkloadLine[] | null {
  try {
    if (id.length > 8000) return null;
    const json = Buffer.from(id, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 12) return null;
    if (!parsed.every(isValidLine)) return null;
    return parsed;
  } catch {
    return null;
  }
}
