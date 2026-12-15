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
