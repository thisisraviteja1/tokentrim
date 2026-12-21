# Architecture

## Stack and why

Next.js 15 (App Router) + TypeScript + Tailwind CSS, deployed on Vercel.
One repo gives me server-rendered share pages with dynamic OG images,
serverless API routes for the LLM and lead capture, and a static landing
page — the three shapes this product needs — without running a separate
backend. TypeScript because the pricing catalogue and engine are exactly
the kind of data where a typo should be a compile error, not a wrong
savings figure. Tailwind because visual quality is graded and utility
classes keep the design in the component where I can see it. No component
library: the UI is a form, a chart of CSS bars and tables; a library
would add bundle weight against the Lighthouse budget for little gain.

## System diagram

```mermaid
flowchart LR
  V[Visitor] -->|plain English| I[/api/intake/]
  I -->|schema-validated JSON| F[Workload form - editable, inferred fields badged]
  V -->|manual entry| F
  F --> E[lib/engine.ts - deterministic]
  P[lib/pricing.ts - official prices] --> E
  E --> R[Results page]
  R -->|email after results| L[/api/leads/]
  L --> S[(Supabase leads)]
  L --> M[Resend email with report link]
  R -->|share| U[/report/id + dynamic OG image/]
```

## Data flow: plain English to report

1. The visitor describes their workload. `POST /api/intake` checks the
   per-IP rate limit, the 2,000-character cap and the daily call cap,
   then calls Gemini (Flash-Lite) server-side with the prompt in
   `PROMPTS.md`, asking for JSON only.
2. The response is parsed and validated against a zod schema
   (`lib/intake.ts`): model ids must exist in the catalogue, shares must
   be 0–1, volumes bounded. Invalid output is discarded wholesale.
3. Valid lines populate the form, with every inferred field badged
   "AI guess". Nothing is calculated until the user reviews/edits and
   clicks calculate. Any failure (timeout, 5xx, invalid JSON, cap hit,
   no key configured) leaves the manual form untouched with a clear
   message. The calculator works with the AI turned off.
4. `lib/engine.ts` prices each line deterministically (lever order and
   no-double-count reasoning documented at the top of that file).
5. Results render headline numbers, lever chart, per-line breakdown and
   top-3 options. Only then is email asked for. The share link encodes
   the workload itself (base64url JSON); email/company are never in it, and the OG image is generated from the
   savings figure.

## Keeping LLM cost and latency bounded

- One small model (Gemini Flash-Lite), temperature 0, max 4,096 output
  tokens, 15s timeout, JSON response mode.
- Max input 2,000 characters; per-IP limit 10 calls / 10 minutes;
  hard daily cap `INTAKE_DAILY_CAP` (default 200 calls/day). At
  Flash-Lite list prices a call costs at most about $0.002 (4,096 output
  tokens at $0.40/1M), so worst-case daily spend is under $0.50, far under the $5/day ceiling. When the cap is
  hit the endpoint returns 503 and the UI falls back to the manual form.
- The LLM is used only for extraction. All money maths is deterministic
  code with tests, so latency and cost of the core product are zero.

## Lead storage

Supabase table `leads`: `id uuid pk`, `email text`, `company text`,
`role text`, `monthly_spend_band text`, `savings_per_month numeric`,
`report_slug text`, `created_at timestamptz default now()`. Inserts go
through the service-role key in the API route only; no client access.
Resend sends the report link; email failure never loses the lead.
Without env vars the endpoint validates and accepts in demo mode so the
flow can be tested end to end before accounts exist.

## Decisions

1. **Lever order: downgrade → routing → caching → batch → committed
   capacity.** Each lever prices the bill that remains, so savings sum
   exactly to the total (asserted in tests). Caching is priced on the
   recommended model, not the one being replaced. Routing only applies
   when no downgrade was taken, because both target the same tokens.
2. **Headline savings exclude Meterline's 20%.** It is a commercial
   offer, not an engineering saving; mixing it in would inflate the
   number users screenshot and share. It is shown separately.
3. **Off-peak DeepSeek rates, labelled.** Peak is exactly 2x; using peak
   would flatter every comparison. Same logic for flagging Gemini 3.8
   Flash's introductory rate that doubles on 2027-01-01.
4. **Share slug encodes the workload.** Zero-backend links that cannot
   leak email/company by construction, and every link is validated
   before the engine sees it. Trade-off: long URLs and no revocation.
   Supabase stores each lead with its slug, but short stored ids are not
   built yet; that is the next step if link length or revocation matters.
5. **In-memory rate limiting.** Correct for a single serverless region
   at launch scale and zero new infrastructure; it resets on deploy and
   does not share state across regions. The daily cap is the real cost
   guard; per-IP limiting is abuse friction. Move to Upstash/Redis when
   traffic justifies it.
6. **No cache saving where no cache rate is published** (Llama via
   Together). Claiming an invented discount would be exactly the kind
   of number this tool exists to debunk.

## At 10,000 reports a day

The calculator is client-side and static, so report generation scales
with the CDN. The pressure points become: (1) intake — move rate limits
and the daily cap to Redis, add a queue or shed load to manual form
past a concurrency limit, and cache extractions by description hash;
(2) leads — Supabase handles this volume easily, but add an index on
`email` and dedupe; (3) OG images — cache rendered images per report id
at the edge; (4) pricing freshness — a scheduled job that diffs provider
pricing pages and alerts before numbers go stale, because trust is the
product. Nothing in the core maths changes.
