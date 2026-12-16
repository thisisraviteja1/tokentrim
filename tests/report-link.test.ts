import { describe, expect, it } from "vitest";
import { analyse, type WorkloadLine } from "@/lib/engine";
import { decodeReport, encodeReport } from "@/lib/report-link";

const line: WorkloadLine = {
  id: "line-1",
  label: "Support bot",
  modelId: "gpt-5.5",
  requestsPerMonth: 40_000,
  avgInputTokens: 1_200,
  avgOutputTokens: 350,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
};

const slug = (payload: unknown): string =>
  Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");

describe("shareable report links", () => {
  it("round-trips a valid workload", () => {
    const decoded = decodeReport(encodeReport([line]));
    expect(decoded).toEqual([line]);
    expect(analyse(decoded!).savingsPerMonth).toBeGreaterThan(0);
  });

  it("rejects crafted slugs with hallucinated models or task types", () => {
    expect(decodeReport(slug([{ ...line, modelId: "gpt-99-ultra" }]))).toBeNull();
    expect(decodeReport(slug([{ ...line, taskType: "reasoning" }]))).toBeNull();
    expect(decodeReport(slug([{ ...line, quality: "whatever" }]))).toBeNull();
  });

  it("rejects out-of-range numbers and shares", () => {
    expect(decodeReport(slug([{ ...line, requestsPerMonth: -5 }]))).toBeNull();
    expect(decodeReport(slug([{ ...line, repeatedPrefixShare: 1.7 }]))).toBeNull();
    expect(decodeReport(slug([{ ...line, avgInputTokens: "1200" }]))).toBeNull();
    expect(decodeReport(slug([{ ...line, requestsPerMonth: 1e12 }]))).toBeNull();
  });

  it("rejects non-array, empty, oversized and garbage payloads", () => {
    expect(decodeReport(slug({ not: "an array" }))).toBeNull();
    expect(decodeReport(slug([]))).toBeNull();
    expect(decodeReport(slug(Array.from({ length: 13 }, () => line)))).toBeNull();
    expect(decodeReport("!!!not-base64-json!!!")).toBeNull();
    expect(decodeReport("x".repeat(9000))).toBeNull();
  });

  it("engine survives an unrecognised task type instead of crashing", () => {
    const weird = { ...line, taskType: "reasoning" } as unknown as WorkloadLine;
    const report = analyse([weird]);
    expect(Number.isFinite(report.optimisedMonthlyCost)).toBe(true);
    expect(report.savingsPerMonth).toBeGreaterThanOrEqual(0);
  });
});
