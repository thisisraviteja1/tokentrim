import { describe, expect, it } from "vitest";
import { extractJson, parseIntake } from "@/lib/intake";

const valid = {
  lines: [
    {
      label: "Support bot",
      modelId: "gpt-5.5",
      requestsPerMonth: 40_000,
      avgInputTokens: 1_200,
      avgOutputTokens: 350,
      taskType: "chat",
      quality: "good-enough",
      repeatedPrefixShare: 0.6,
      batchableShare: 0,
      inferredFields: ["avgInputTokens", "avgOutputTokens"],
    },
  ],
};

describe("intake schema validation", () => {
  it("accepts a well-formed extraction", () => {
    expect(parseIntake(valid)?.lines).toHaveLength(1);
  });

  it("rejects hallucinated model ids and out-of-range shares", () => {
    expect(parseIntake({ lines: [{ ...valid.lines[0], modelId: "gpt-99-ultra" }] })).toBeNull();
    expect(parseIntake({ lines: [{ ...valid.lines[0], repeatedPrefixShare: 1.7 }] })).toBeNull();
    expect(parseIntake({ lines: [] })).toBeNull();
    expect(parseIntake("not an object")).toBeNull();
  });

  it("extracts JSON from fenced or chatty LLM output, else null", () => {
    expect(extractJson("```json\n" + JSON.stringify(valid) + "\n```")).toEqual(valid);
    expect(extractJson("Sure! " + JSON.stringify(valid) + " hope that helps")).toEqual(valid);
    expect(extractJson("I cannot help with that.")).toBeNull();
  });
});
