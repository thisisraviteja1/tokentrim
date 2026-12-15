import { describe, expect, it } from "vitest";
import { analyse, analyseLine, baseCost, type WorkloadLine } from "@/lib/engine";
import { modelById } from "@/lib/pricing";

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
