# Build log

## Day 1 — 2026-12-15
**Hours worked:** ~4
**Shipped today:** Named the product TokenTrim. Scaffolded Next.js 15 +
TypeScript + Tailwind. Researched current pricing for 6 providers
(OpenAI, Anthropic, Google, Mistral, DeepSeek, Llama via Together) and
built the catalogue in `lib/pricing.ts` with official source URLs.
Deterministic cost engine (`lib/engine.ts`) with documented lever order
(downgrade → routing → caching → batch → committed capacity) and a
no-double-count invariant. 13 vitest tests passing, CI workflow.
Landing page, plain-English intake box (Gemini server route, zod schema
validation, inferred-field badges, manual fallback, rate limit + daily
cap), multi-line workload form with localStorage persistence, results
page (headline numbers, lever chart, per-line breakdown, top-3 options,
honest already-efficient and high-savings states), lead capture API
(Supabase/Resend ready, demo-mode fallback), shareable report URL with
dynamic OG image. First drafts of all required docs.
**Learned:** Provider line-ups moved a lot in 2026 — several models I
expected (GPT-5 mini/nano, Gemini 2.5 Pro/Flash, Llama on Groq) are
deprecated, rerouted or enterprise-only, so the catalogue uses the
current flagship/mid/smallest per provider and flags preview/introductory
rates instead of pretending prices are stable. DeepSeek's direct API
lists only two models and prices peak at exactly 2x off-peak; I used
off-peak and labelled it, because peak rates would flatter the savings.
**Stuck on:** No Gemini/Supabase/Resend keys wired yet, so intake and
lead storage are verified only in fallback/demo mode. Customer
conversations not started — outreach plan is in CUSTOMER_CONVERSATIONS.md
and they must be real people, so this is on me, not the code.
**Tomorrow:** Create GitHub repo + push (check CI green), deploy to
Vercel, wire Gemini key and test intake end to end, Supabase `leads`
table + Resend sender, start customer outreach (3 conversations),
Lighthouse pass on the deployed URL.

## Day 2 — 2026-12-16
**Hours worked:** ~2
**Shipped today:** Hardening pass before deploy. Accessibility and
best-practices fixes from a manual + axe-core audit (0 violations on
home and report pages): SVG favicon (was 404ing), skip-to-content
link, visible focus outlines, 44px touch targets, table header scopes
and captions, form autocomplete attributes, character-count hint on
the intake box, OG/Twitter/theme-color metadata, and security headers
(nosniff, referrer policy, frame options, permissions policy).
Test suite grew from 13 to 27: engine edge cases (zero traffic, empty
workload, clamped/NaN shares, routing path, no-batch-discount
providers, multi-line sums, a never-negative-savings property check
across all 17 models) plus a new report-link suite. Writing the
report-link tests caught a real bug: shareable report slugs are
user-controlled input, and a crafted slug with a hallucinated model
or task type crashed the report page. `decodeReport` now validates
every field (model id, task, quality, numeric ranges) and the engine
falls back to the current model instead of throwing — crafted links
return 404. Also prepared the deploy checklist (GitHub/Vercel/Gemini/
Supabase/Resend, copy-paste ready) and the customer-outreach pack
(3 message templates + 10-question interview guide) under `working/`.
Production build verified: home page 117 kB first load, static.
**Learned:** A shareable-URL feature is an input-validation surface,
not just an encoding trick — anything in a URL will eventually be
hand-crafted by someone. Lighthouse itself could not run in this
environment (no usable Chrome), so today's scores are axe-core +
manual checks; the real Lighthouse run happens on the deployed URL.
**Stuck on:** Deploy steps need my accounts/keys (GitHub repo, Vercel,
Gemini, Supabase, Resend) — checklist written, execution is next.
Customer conversations still not started; outreach pack is ready to
send today.
**Tomorrow:** Push to GitHub, deploy to Vercel, wire keys, smoke-test
intake + lead email end to end, run Lighthouse on the live URL, send
the first outreach messages.

## Day 3 — 2026-12-17
**Hours worked:** ~0.5
**Shipped today:** Intake robustness fix. Reviewing the Day 3 test
pack's volume cases ("10k a week", "2.4M a year") against the schema
showed a real failure shape: the prompt converts volumes to per-month
(x4.33, /12), so the LLM legitimately returns floats — and the strict
`z.number().int()` schema rejected the whole extraction, dumping the
user into the manual form. Integer fields now round first and
range-check after rounding, so converted volumes survive while
out-of-range values (0.4 requests, negative tokens) still fail.
`inferredFields` is now filtered to the nine real field names and
deduped, instead of accepting arbitrary strings the UI would try to
badge. Test suite 27 → 29, typecheck/lint/build clean.
**Learned:** Validation strictness has a direction: reject what is
dangerous (hallucinated models, out-of-range shares), normalise what
is merely untidy (float volumes, duplicate guess badges).
**Stuck on:** Deploy + keys (Gemini/Supabase/Resend) and the live
intake test-pack run still need my accounts; customer conversations
still to start — outreach pack is ready.
**Tomorrow:** Deploy to Vercel with keys, run the six intake test
inputs live and record real breakage in PROMPTS.md, Lighthouse on the
live URL, send outreach batch 1.

## Day 4 — 2026-12-18
**Hours worked:** ~1
**Shipped today:** Intake hardening for chatty LLM output. The JSON
extractor sliced from the first "{" to the last "}", so prose with
braces before the JSON ("use {curly} braces…") made the whole
extraction fail. It now scans for balanced {...} candidates
(string-aware, so braces inside JSON strings don't count) and returns
the first that parses. Labels are trimmed and whitespace-collapsed
before the length check, so padded labels render cleanly and a
whitespace-only label is rejected. Test suite 29 → 31, typecheck,
lint and production build clean.
**Learned:** "Return ONLY JSON" is a request, not a guarantee — the
parser has to survive prose around the JSON, including prose that
itself contains braces.
**Stuck on:** Deploy + keys (Gemini/Supabase/Resend) still need my
accounts; customer conversations still to start — outreach pack is
ready.
**Tomorrow:** Deploy to Vercel with keys, run the six intake test
inputs live and record real breakage in PROMPTS.md, Lighthouse on the
live URL, send outreach batch 1.

## Day 5 — 2026-12-19
**Hours worked:** ~2
**Shipped today:** Intake normalisation for right-answer-wrong-spelling
LLM output. Model ids, task types and quality now match
case-insensitively ("GPT-5.5", "FRONTIER"), the US spelling
"summarization" maps to "summarisation", and percent-style shares
(60 for 0.6) are read as percents — a share above 1 can only be a
percent or nonsense, and nonsense above 100 still fails validation.
Unknown models and task types are still rejected. Test suite
31 → 33, typecheck, lint and production build clean.
**Learned:** Strict enums punish casing, not wrongness. Normalise
the spelling, then validate the meaning — same rule as Day 3's
rounding and Day 4's label trim.
**Stuck on:** Deploy + keys (Gemini/Supabase/Resend) still need my
accounts; customer conversations still to start — outreach pack is
ready.
**Tomorrow:** Deploy to Vercel with keys, run the six intake test
inputs live and record real breakage in PROMPTS.md, Lighthouse on
the live URL, send outreach batch 1, record the demo.

## Day 6 — 2026-12-20
**Hours worked:** 5
**Shipped today:** Next.js updated to 15.5.10 for the CVE-2025-66478
security fix; MIT licence added. TokenTrim deployed live on Vercel
(https://tokentrim-zeta.vercel.app) and smoke-tested end to end: AI
intake, cost engine, share links, Supabase lead save. Customer
outreach: 8 builders messaged on LinkedIn, 2 replied with initial
interest; an r/LLMDevs post was removed by Reddit's filters with 0
comments.
**Learned:** Real user replies move slower than build time — outreach
belongs on Day 2 of a 6-day build, not Day 6.
**Stuck on:** No completed customer conversation yet; both replies are
waiting on a follow-up or a report.
**Tomorrow:** README (live URL, screenshots), Lighthouse on the live
URL, finish RETRO and the conversation docs, final checks, submit.

## Day 7 — 2026-12-21
**Hours worked:** 4
**Shipped today:** Found that the brief's own intake example returned
502 on the live site; fixed it by raising the output-token cap from
1,200 to 4,096 and logging the failure reason (c7c07cf), then verified
the example live. Docs completed: DEVLOG.md (engineering notes, known
issues), USER_INTERVIEWS.md, RETRO.md, CUSTOMER_CONVERSATIONS.md
(8 reached, 2 replied, 0 completed); README with live URL, Decisions
and screenshots; corrected the share-link docs. Lighthouse on the live
URL: 100/100/100/100, mobile and desktop. Final verification: tests
33/33, CI green, live URL and share link open signed-out.
**Learned:** "Return only JSON" is a request, not a guarantee — parsers
and validators must survive real model output, and tests written from
failing inputs are how you find that out.
**Stuck on:** 0 of 3 customer conversations completed by submission.
**Tomorrow:** Record the demo and submit; follow up with the two
founders who replied.
