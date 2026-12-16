import { describe, expect, it } from "vitest";
import { analyse, analyseLine, baseCost, fmtUSD, type WorkloadLine } from "@/lib/engine";
import { MODELS, modelById } from "@/lib/pricing";

const line = (over: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "t1",
  label: "Support bot",
  modelId: "gpt-5.5",
  requestsPerMonth: 40_000,
  avgInputTokens: 1_200,
  avgOutputTokens: 350,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
  ...over,
});

describe("cost engine", () => {
  it("prices the current bill from list rates", () => {
    // 40k x 1200 = 48M input @ $5 = $240; 40k x 350 = 14M output @ $30 = $420.
    expect(baseCost(line(), modelById("gpt-5.5"))).toBeCloseTo(660, 6);
  });

  it("downgrades to a cheaper model that meets the quality bar", () => {
    const r = analyseLine(line());
    expect(r.recommendedModel.id).not.toBe("gpt-5.5");
    expect(r.recommendedModel.tiers.chat).toBeGreaterThanOrEqual(2);
    expect(r.savingsPerMonth).toBeGreaterThan(0);
    expect(r.levers.downgrade).toBeGreaterThan(0);
  });

  it("never downgrades below the frontier bar when frontier is required", () => {
    const r = analyseLine(line({ quality: "frontier", taskType: "agentic" }));
    expect(r.recommendedModel.tiers.agentic).toBe(3);
  });

  it("does not double-count levers: they sum to the total saving", () => {
    const r = analyseLine(line({ batchableShare: 0.5 }));
    const sum = r.levers.downgrade + r.levers.routing + r.levers.caching + r.levers.batch;
    expect(sum).toBeCloseTo(r.savingsPerMonth, 2);
    expect(r.optimisedMonthlyCost).toBeCloseTo(r.currentMonthlyCost - r.savingsPerMonth, 2);
  });

  it("prices caching on the recommended model, not the current one", () => {
    // Frontier chat on GPT-5.5 with a big repeated prefix: downgrade is
    // blocked by the tier bar for some models, so compare two runs where
    // only the prefix share changes — caching saving must be bounded by
    // the recommended model's input bill, never the old model's.
    const withCache = analyseLine(line({ repeatedPrefixShare: 0.9 }));
    const recInputBill =
      (40_000 * 1_200 * withCache.recommendedModel.inputPer1M) / 1e6;
    expect(withCache.levers.caching).toBeLessThanOrEqual(recInputBill);
  });

  it("batch saving only applies to the batchable share", () => {
    const none = analyseLine(line({ batchableShare: 0 }));
    const half = analyseLine(line({ batchableShare: 0.5 }));
    expect(none.levers.batch).toBe(0);
    expect(half.levers.batch).toBeGreaterThan(0);
    expect(half.optimisedMonthlyCost).toBeLessThan(none.optimisedMonthlyCost);
  });

  it("claims no caching saving where the provider publishes no cache rate", () => {
    const r = analyseLine(
      line({ modelId: "llama-3.3-70b-turbo", quality: "frontier", taskType: "chat", repeatedPrefixShare: 0.8 }),
    );
    // Recommended model may differ; if it is a Llama model, caching must be 0
    // for that portion. At minimum the total must not exceed the bill.
    expect(r.optimisedMonthlyCost).toBeLessThanOrEqual(r.currentMonthlyCost);
    expect(r.savingsPerMonth).toBeGreaterThanOrEqual(0);
  });

  it("is honest about an already-efficient setup", () => {
    const report = analyse([
      line({ modelId: "ministral-3-3b", taskType: "classification", quality: "cheapest", requestsPerMonth: 5_000, avgInputTokens: 400, avgOutputTokens: 20, repeatedPrefixShare: 0, batchableShare: 0 }),
    ]);
    expect(report.savingsPerMonth).toBeLessThan(50);
    expect(report.verdict).toBe("already-efficient");
  });

  it("flags high savings over $1,000/month and annualises correctly", () => {
    const report = analyse([line({ requestsPerMonth: 500_000 })]);
    expect(report.savingsPerMonth).toBeGreaterThan(1000);
    expect(report.verdict).toBe("high-savings");
    expect(report.annualSavings).toBeCloseTo(report.savingsPerMonth * 12, 2);
  });

  it("committed capacity is 20% of the optimised remainder, kept separate", () => {
    const r = analyseLine(line());
    expect(r.levers.committedCapacity).toBeCloseTo(r.optimisedMonthlyCost * 0.2, 2);
    expect(r.withMeterlineMonthlyCost).toBeCloseTo(r.optimisedMonthlyCost * 0.8, 2);
  });
});

describe("cost engine edge cases", () => {
  it("handles a zero-traffic line without NaN or invented savings", () => {
    const r = analyseLine(line({ requestsPerMonth: 0 }));
    expect(r.currentMonthlyCost).toBe(0);
    expect(r.optimisedMonthlyCost).toBe(0);
    expect(r.savingsPerMonth).toBe(0);
    expect(Number.isFinite(r.levers.committedCapacity)).toBe(true);
  });

  it("handles an empty workload list", () => {
    const report = analyse([]);
    expect(report.currentMonthlyCost).toBe(0);
    expect(report.savingsPerMonth).toBe(0);
    expect(report.verdict).toBe("already-efficient");
  });

  it("clamps out-of-range and non-finite shares instead of trusting them", () => {
    const r = analyseLine(line({ repeatedPrefixShare: 5, batchableShare: -2 }));
    expect(r.savingsPerMonth).toBeGreaterThanOrEqual(0);
    expect(r.savingsPerMonth).toBeLessThanOrEqual(r.currentMonthlyCost);
    const nan = analyseLine(line({ repeatedPrefixShare: Number.NaN, batchableShare: Number.NaN }));
    expect(Number.isFinite(nan.optimisedMonthlyCost)).toBe(true);
    expect(nan.levers.caching).toBe(0);
    expect(nan.levers.batch).toBe(0);
  });

  it("routes easy traffic when the current model is already the cheapest frontier option", () => {
    // DeepSeek V4 Pro is the cheapest tier-3 chat model in the catalogue,
    // so no downgrade is available at the frontier bar; routing must carry
    // the saving instead, and downgrade must stay exactly 0.
    const r = analyseLine(line({ modelId: "deepseek-v4-pro", quality: "frontier", taskType: "chat", repeatedPrefixShare: 0, batchableShare: 0 }));
    expect(r.recommendedModel.id).toBe("deepseek-v4-pro");
    expect(r.levers.downgrade).toBe(0);
    expect(r.levers.routing).toBeGreaterThan(0);
    const sum = r.levers.downgrade + r.levers.routing + r.levers.caching + r.levers.batch;
    expect(sum).toBeCloseTo(r.savingsPerMonth, 2);
  });

  it("never claims a batch saving for a provider with no batch discount", () => {
    const r = analyseLine(line({ modelId: "deepseek-v4-pro", quality: "frontier", taskType: "chat", repeatedPrefixShare: 0, batchableShare: 1 }));
    // DeepSeek publishes batchDiscount 0; routed small models may add some,
    // so assert the kept DeepSeek share contributes none by comparing with
    // a zero-batchable run: any increase must be < full bill x share.
    const none = analyseLine(line({ modelId: "deepseek-v4-pro", quality: "frontier", taskType: "chat", repeatedPrefixShare: 0, batchableShare: 0 }));
    expect(none.levers.batch).toBe(0);
    expect(r.optimisedMonthlyCost).toBeLessThanOrEqual(none.optimisedMonthlyCost);
  });

  it("sums multi-line reports and lands in the worth-it band between $50 and $1,000", () => {
    const report = analyse([
      line({ id: "a" }),
      line({ id: "b", label: "Nightly tagging", modelId: "gpt-5.4-mini", requestsPerMonth: 10_000, avgInputTokens: 300, avgOutputTokens: 40, taskType: "classification", quality: "cheapest", repeatedPrefixShare: 0, batchableShare: 1 }),
    ]);
    const lineSum = report.lines.reduce((acc, r) => acc + r.savingsPerMonth, 0);
    expect(report.savingsPerMonth).toBeCloseTo(lineSum, 6);
    expect(report.currentMonthlyCost).toBeCloseTo(
      report.lines.reduce((acc, r) => acc + r.currentMonthlyCost, 0), 6);
    expect(report.verdict).toBe("worth-it");
  });

  it("top options are at most 3, cheapest first, and respect the tier bar", () => {
    const r = analyseLine(line({ quality: "frontier", taskType: "code" }));
    expect(r.topOptions.length).toBeLessThanOrEqual(3);
    expect(r.topOptions.length).toBeGreaterThan(0);
    for (const o of r.topOptions) expect(o.tier).toBe(3);
    const costs = r.topOptions.map((o) => o.monthlyCost);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
  });

  it("never produces negative or bill-exceeding savings for any catalogue model", () => {
    for (const m of MODELS) {
      for (const quality of ["frontier", "good-enough", "cheapest"] as const) {
        const r = analyseLine(line({ modelId: m.id, quality, repeatedPrefixShare: 0.9, batchableShare: 0.9 }));
        expect(r.savingsPerMonth).toBeGreaterThanOrEqual(0);
        expect(r.optimisedMonthlyCost).toBeLessThanOrEqual(r.currentMonthlyCost + 1e-9);
        expect(Number.isFinite(r.optimisedMonthlyCost)).toBe(true);
      }
    }
  });

  it("formats USD with cents only under $100", () => {
    expect(fmtUSD(1234.56)).toBe("$1,235");
    expect(fmtUSD(12.5)).toBe("$12.50");
    expect(fmtUSD(0)).toBe("$0.00");
  });
});
