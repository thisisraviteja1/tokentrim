# Tests

Run everything with `npm test` (vitest). CI runs lint, typecheck and
tests on every push to `main` (`.github/workflows/ci.yml`).

## tests/engine.test.ts (19 tests)

| Test | Covers |
|---|---|
| prices the current bill from list rates | Base cost arithmetic against hand-computed $660 |
| downgrades to a cheaper model that meets the quality bar | Downgrade lever picks a tier-sufficient cheaper model |
| never downgrades below the frontier bar | "Must stay frontier" is a hard constraint |
| does not double-count levers | Downgrade+routing+caching+batch sum exactly to total saving |
| prices caching on the recommended model | Caching saving bounded by recommended model's input bill |
| batch saving only applies to the batchable share | Batch lever proportionality |
| no caching saving where no cache rate is published | Llama/Together honesty guard |
| honest about an already-efficient setup | Under-$50 verdict, no invented savings |
| flags high savings and annualises | >$1,000 verdict, annual = monthly x 12 |
| committed capacity is 20% of the remainder | Meterline discount kept separate from headline |
| zero-traffic line | No NaN, no invented savings at 0 requests |
| empty workload list | Zeroed report, already-efficient verdict |
| clamps out-of-range / NaN shares | Shares >1, negative, NaN cannot inflate savings |
| routing when current model is cheapest frontier | Downgrade stays 0, routing carries the saving, invariant holds |
| no batch saving without a batch discount | DeepSeek (batchDiscount 0) claims none on its kept share |
| multi-line report sums + worth-it band | Line savings sum to report; $50–$1,000 verdict |
| top options ≤3, cheapest first, tier-respecting | Frontier/code options all tier 3, sorted by cost |
| savings never negative or above the bill | Property check across all 17 models × 3 quality levels |
| USD formatting | Cents only under $100 |

## tests/report-link.test.ts (5 tests)

| Test | Covers |
|---|---|
| round-trips a valid workload | Encode → decode → analyse end to end |
| rejects hallucinated models / task types | Crafted slugs cannot price invented models |
| rejects out-of-range numbers | Negative, string-typed, absurd or >1 share values 404 |
| rejects garbage payloads | Non-array, empty, >12 lines, oversized, non-JSON |
| engine survives unknown task type | Defensive fallback instead of a crashed report page |

## tests/intake.test.ts (3 tests)

| Test | Covers |
|---|---|
| accepts a well-formed extraction | Happy-path schema validation |
| rejects hallucinated model ids and out-of-range shares | LLM output cannot invent models or impossible shares |
| extracts JSON from fenced/chatty output, else null | Robust parsing with a clean failure mode |
