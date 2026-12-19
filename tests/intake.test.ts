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
    // Shares above 100 are neither fractions nor percents.
    expect(parseIntake({ lines: [{ ...valid.lines[0], repeatedPrefixShare: 170 }] })).toBeNull();
    expect(parseIntake({ lines: [] })).toBeNull();
    expect(parseIntake("not an object")).toBeNull();
  });

  it("extracts JSON from fenced or chatty LLM output, else null", () => {
    expect(extractJson("```json\n" + JSON.stringify(valid) + "\n```")).toEqual(valid);
    expect(extractJson("Sure! " + JSON.stringify(valid) + " hope that helps")).toEqual(valid);
    expect(extractJson("I cannot help with that.")).toBeNull();
  });

  it("rounds float volumes from weekly/yearly conversions instead of rejecting", () => {
    // "10k code completions a week" -> 10000 x 4.33; "2.4M a year" -> /12.
    const weekly = parseIntake({
      lines: [{ ...valid.lines[0], requestsPerMonth: 43_300.4, avgInputTokens: 2_999.6 }],
    });
    expect(weekly?.lines[0].requestsPerMonth).toBe(43_300);
    expect(weekly?.lines[0].avgInputTokens).toBe(3_000);
    // Rounding must not smuggle out-of-range values past the checks.
    expect(parseIntake({ lines: [{ ...valid.lines[0], requestsPerMonth: 0.4 }] })).toBeNull();
    expect(parseIntake({ lines: [{ ...valid.lines[0], avgOutputTokens: -3 }] })).toBeNull();
  });

  it("finds JSON after prose braces and ignores braces inside strings", () => {
    // Chatty models write prose with braces before the JSON; slicing
    // first-"{" to last-"}" used to grab the prose and fail.
    expect(extractJson("Use {curly} braces like this: " + JSON.stringify(valid))).toEqual(valid);
    const braced = { lines: [{ ...valid.lines[0], label: "Bot {v2}" }] };
    expect(extractJson("Here you go: " + JSON.stringify(braced) + " done")).toEqual(braced);
  });

  it("trims padded labels and rejects whitespace-only labels", () => {
    const padded = parseIntake({ lines: [{ ...valid.lines[0], label: "  Support\n  bot  " }] });
    expect(padded?.lines[0].label).toBe("Support bot");
    expect(parseIntake({ lines: [{ ...valid.lines[0], label: "   " }] })).toBeNull();
  });

  it("normalises enum casing and the US spelling instead of rejecting", () => {
    // Models write "GPT-5.5", "summarization" and "FRONTIER" for the
    // canonical ids; casing should not dump the user into the manual form.
    const parsed = parseIntake({
      lines: [
        {
          ...valid.lines[0],
          modelId: "GPT-5.5",
          taskType: "Summarization",
          quality: "FRONTIER",
        },
      ],
    });
    expect(parsed?.lines[0].modelId).toBe("gpt-5.5");
    expect(parsed?.lines[0].taskType).toBe("summarisation");
    expect(parsed?.lines[0].quality).toBe("frontier");
    // Normalisation must not rescue genuinely unknown values.
    expect(parseIntake({ lines: [{ ...valid.lines[0], taskType: "translation" }] })).toBeNull();
  });

  it("reads percent-style shares as percents", () => {
    // "60% repeated prefix" comes back as 60, not 0.6.
    const parsed = parseIntake({
      lines: [{ ...valid.lines[0], repeatedPrefixShare: 60, batchableShare: 25 }],
    });
    expect(parsed?.lines[0].repeatedPrefixShare).toBe(0.6);
    expect(parsed?.lines[0].batchableShare).toBe(0.25);
    // A plain fraction still passes through untouched.
    const fraction = parseIntake({ lines: [{ ...valid.lines[0], repeatedPrefixShare: 0.6 }] });
    expect(fraction?.lines[0].repeatedPrefixShare).toBe(0.6);
  });

  it("drops unknown inferred-field names and dedupes instead of rejecting", () => {
    const parsed = parseIntake({
      lines: [
        {
          ...valid.lines[0],
          inferredFields: ["avgInputTokens", "avgInputTokens", "monthlyCost", "__proto__"],
        },
      ],
    });
    expect(parsed?.lines[0].inferredFields).toEqual(["avgInputTokens"]);
  });
});
