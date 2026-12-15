# Tests

Run everything with `npm test` (vitest). CI runs lint, typecheck and
tests on every push to `main` (`.github/workflows/ci.yml`).

## tests/engine.test.ts (10 tests)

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

## tests/intake.test.ts (3 tests)

| Test | Covers |
|---|---|
| accepts a well-formed extraction | Happy-path schema validation |
| rejects hallucinated model ids and out-of-range shares | LLM output cannot invent models or impossible shares |
| extracts JSON from fenced/chatty output, else null | Robust parsing with a clean failure mode |
