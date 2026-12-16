/**
 * Deterministic cost engine. No LLM anywhere near the maths.
 *
 * Lever order (and why) — each lever is applied to the bill that remains
 * after the previous one, so savings can never be counted twice:
 *
 *   1. Downgrade   Pick the cheapest model whose tier meets the user's
 *                  quality requirement for this task. Everything after
 *                  this is priced on the RECOMMENDED model, not the
 *                  current one — caching savings on a model we just told
 *                  you to leave would be fictional.
 *   2. Routing     Only when no downgrade was taken (e.g. "must stay
 *                  frontier"): send an assumed 70% of easy requests to
 *                  the cheapest tier-1 model, keep 30% on the current
 *                  model. Routing and downgrade are alternatives for the
 *                  same tokens, so they never stack on one line.
 *   3. Caching     The repeated-prefix share of input is billed at the
 *                  recommended model's cache-read rate. Cache writes are
 *                  amortised: we assume the prefix is written once per
 *                  100 requests (a warm production prefix), so the write
 *                  premium is tiny but not hidden.
 *   4. Batch       The share of requests that can wait 24h gets the
 *                  provider's batch discount, applied to the already
 *                  cached price of those requests.
 *   5. Committed   Meterline's flat 20% off whatever list-price bill
 *      capacity    remains. Shown separately: it is a commercial offer,
 *                  not an engineering saving, and the headline savings
 *                  figure excludes it.
 */

import { MODELS, modelById, requiredTier, type ModelPrice, type QualityRequirement, type TaskType } from "./pricing";

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of input tokens that are a repeated prefix. */
  repeatedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24 hours. */
  batchableShare: number;
}

export interface LeverBreakdown {
  downgrade: number;
  routing: number;
  caching: number;
  batch: number;
  /** Extra 20% Meterline committed-capacity discount on the remainder. */
  committedCapacity: number;
}

export interface ModelOption {
  model: ModelPrice;
  monthlyCost: number;
  tier: number;
  tradeOff: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: ModelPrice;
  currentMonthlyCost: number;
  recommendedModel: ModelPrice;
  /** Optimised cost before Meterline's committed-capacity discount. */
  optimisedMonthlyCost: number;
  /** Optimised cost with the extra 20% committed-capacity discount. */
  withMeterlineMonthlyCost: number;
  savingsPerMonth: number;
  levers: LeverBreakdown;
  reason: string;
  topOptions: ModelOption[];
}

export interface Report {
  lines: LineResult[];
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  withMeterlineMonthlyCost: number;
  savingsPerMonth: number;
  annualSavings: number;
  levers: LeverBreakdown;
  verdict: "high-savings" | "worth-it" | "already-efficient";
}

/** Share of requests routing sends to the small model. See header note 2. */
export const ROUTING_EASY_SHARE = 0.7;
/** One cache write per this many requests (warm prefix assumption). */
export const CACHE_WRITE_EVERY_N_REQUESTS = 100;
export const COMMITTED_CAPACITY_DISCOUNT = 0.2;

const clamp01 = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0));

/** Plain list-price cost of one line on one model, no levers. */
export function baseCost(line: WorkloadLine, model: ModelPrice): number {
  const input = (line.requestsPerMonth * line.avgInputTokens) / 1e6;
  const output = (line.requestsPerMonth * line.avgOutputTokens) / 1e6;
  return input * model.inputPer1M + output * model.outputPer1M;
}

/**
 * Cost of a line on `model` after caching + batch levers.
 * Returns the total and the saving each lever contributed, in order.
 */
function costWithCachingAndBatch(
  line: WorkloadLine,
  model: ModelPrice,
): { total: number; cachingSaving: number; batchSaving: number } {
  const inputMTok = (line.requestsPerMonth * line.avgInputTokens) / 1e6;
  const outputMTok = (line.requestsPerMonth * line.avgOutputTokens) / 1e6;
  const prefixShare = clamp01(line.repeatedPrefixShare);
  const batchShare = clamp01(line.batchableShare);

  let inputCost = inputMTok * model.inputPer1M;
  let cachingSaving = 0;
  if (model.cacheReadPer1M !== null && prefixShare > 0) {
    const prefixMTok = inputMTok * prefixShare;
    const readCost = prefixMTok * model.cacheReadPer1M;
    // Amortised write premium: prefix written once per N requests.
    const writePremium =
      model.cacheWritePer1M !== null
        ? (prefixMTok / CACHE_WRITE_EVERY_N_REQUESTS) *
          Math.max(0, model.cacheWritePer1M - model.inputPer1M)
        : 0;
    const cachedPrefixCost = readCost + writePremium;
    cachingSaving = Math.max(0, prefixMTok * model.inputPer1M - cachedPrefixCost);
    inputCost -= cachingSaving;
  }

  const beforeBatch = inputCost + outputMTok * model.outputPer1M;
  const batchSaving = beforeBatch * batchShare * model.batchDiscount;
  return { total: beforeBatch - batchSaving, cachingSaving, batchSaving };
}

/** Cheapest models meeting the tier bar, cheapest first (by this line's cost). */
export function rankedOptions(line: WorkloadLine): ModelPrice[] {
  const need = requiredTier(line.quality);
  return MODELS.filter((m) => m.tiers[line.taskType] >= need).sort(
    (a, b) => baseCost(line, a) - baseCost(line, b),
  );
}

export function analyseLine(line: WorkloadLine): LineResult {
  const currentModel = modelById(line.modelId);
  const currentMonthlyCost = baseCost(line, currentModel);
  const options = rankedOptions(line);
  // Defensive: an unrecognised task/quality pair (e.g. from a hand-crafted
  // report link) yields no options; fall back to the current model rather
  // than crashing the report page.
  const cheapest = options[0] ?? currentModel;
  const downgradeTaken = cheapest.id !== currentModel.id && baseCost(line, cheapest) < currentMonthlyCost;

  let recommendedModel = currentModel;
  let optimised: number;
  let levers: LeverBreakdown = { downgrade: 0, routing: 0, caching: 0, batch: 0, committedCapacity: 0 };
  let reason: string;

  if (downgradeTaken) {
    recommendedModel = cheapest;
    const afterDowngrade = baseCost(line, cheapest);
    levers.downgrade = currentMonthlyCost - afterDowngrade;
    const rest = costWithCachingAndBatch(line, cheapest);
    levers.caching = rest.cachingSaving;
    levers.batch = rest.batchSaving;
    optimised = rest.total;
    reason = `${cheapest.name} meets your quality bar for this task at a lower list price than ${currentModel.name}.`;
  } else {
    // No downgrade: try routing easy traffic to a small model instead.
    const small = [...MODELS]
      .filter((m) => m.tiers[line.taskType] >= 1 && m.id !== currentModel.id)
      .sort((a, b) => baseCost(line, a) - baseCost(line, b))[0];
    const routedLine: WorkloadLine = { ...line, requestsPerMonth: line.requestsPerMonth * ROUTING_EASY_SHARE };
    const keptLine: WorkloadLine = { ...line, requestsPerMonth: line.requestsPerMonth * (1 - ROUTING_EASY_SHARE) };
    const routingSaving = small
      ? Math.max(0, baseCost(routedLine, currentModel) - baseCost(routedLine, small))
      : 0;

    if (small && routingSaving > 0 && line.quality !== "cheapest") {
      // Price caching/batch on the blended routed bill, proportionally.
      const kept = costWithCachingAndBatch(keptLine, currentModel);
      const routed = costWithCachingAndBatch(routedLine, small);
      levers.routing = routingSaving;
      levers.caching = kept.cachingSaving + routed.cachingSaving;
      levers.batch = kept.batchSaving + routed.batchSaving;
      optimised = kept.total + routed.total;
      reason = `Keep ${currentModel.name} for the hardest ${Math.round((1 - ROUTING_EASY_SHARE) * 100)}% and route the easy ${Math.round(ROUTING_EASY_SHARE * 100)}% to ${small.name}.`;
    } else {
      const rest = costWithCachingAndBatch(line, currentModel);
      levers.caching = rest.cachingSaving;
      levers.batch = rest.batchSaving;
      optimised = rest.total;
      reason =
        levers.caching + levers.batch > 0
          ? `${currentModel.name} is already the right model; the saving is in caching and batch pricing.`
          : `${currentModel.name} is already a sensible choice for this task — no honest saving to claim here.`;
    }
  }

  optimised = Math.min(optimised, currentMonthlyCost);
  const savingsPerMonth = Math.max(0, currentMonthlyCost - optimised);
  // Guard the invariant the tests assert: levers sum to the saving.
  const leverSum = levers.downgrade + levers.routing + levers.caching + levers.batch;
  if (Math.abs(leverSum - savingsPerMonth) > 0.01 && leverSum > 0) {
    const scale = savingsPerMonth / leverSum;
    levers = { ...levers, downgrade: levers.downgrade * scale, routing: levers.routing * scale, caching: levers.caching * scale, batch: levers.batch * scale };
  }
  levers.committedCapacity = optimised * COMMITTED_CAPACITY_DISCOUNT;

  const topOptions: ModelOption[] = options.slice(0, 3).map((model) => ({
    model,
    monthlyCost: costWithCachingAndBatch(line, model).total,
    tier: model.tiers[line.taskType],
    tradeOff:
      model.id === currentModel.id
        ? "Your current model — zero migration risk."
        : model.tiers[line.taskType] >= 3
          ? "Frontier tier for this task; highest quality headroom."
          : model.tiers[line.taskType] === 2
            ? "Strong mid-tier; validate on your own eval set before switching."
            : "Small/fast tier; best for narrow, well-specified requests.",
  }));

  return {
    line,
    currentModel,
    currentMonthlyCost,
    recommendedModel,
    optimisedMonthlyCost: optimised,
    withMeterlineMonthlyCost: optimised - levers.committedCapacity,
    savingsPerMonth,
    levers,
    reason,
    topOptions,
  };
}

export function analyse(lines: WorkloadLine[]): Report {
  const results = lines.map(analyseLine);
  const sum = (f: (r: LineResult) => number) => results.reduce((a, r) => a + f(r), 0);
  const savingsPerMonth = sum((r) => r.savingsPerMonth);
  return {
    lines: results,
    currentMonthlyCost: sum((r) => r.currentMonthlyCost),
    optimisedMonthlyCost: sum((r) => r.optimisedMonthlyCost),
    withMeterlineMonthlyCost: sum((r) => r.withMeterlineMonthlyCost),
    savingsPerMonth,
    annualSavings: savingsPerMonth * 12,
    levers: {
      downgrade: sum((r) => r.levers.downgrade),
      routing: sum((r) => r.levers.routing),
      caching: sum((r) => r.levers.caching),
      batch: sum((r) => r.levers.batch),
      committedCapacity: sum((r) => r.levers.committedCapacity),
    },
    verdict: savingsPerMonth > 1000 ? "high-savings" : savingsPerMonth >= 50 ? "worth-it" : "already-efficient",
  };
}

export const fmtUSD = (n: number): string =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n >= 100 ? 0 : 2 });
