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
