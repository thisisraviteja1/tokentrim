# TokenTrim

**Live URL:** _TODO (Day 2): add Vercel deployment URL here._
**Demo video:** _TODO (Day 5): add link here._
**Screenshots:** _TODO (Day 5): add 3+ screenshots of the deployed URL._

TokenTrim is a free LLM cost optimizer for engineers and founders who picked a
model at launch and never revisited it. Describe your workload — in plain
English or in the form — and it shows what you spend today, which cheaper
models meet your quality bar, which pricing levers (downgrade, routing,
prompt caching, batch) you're missing, and your monthly/annual saving.
Every price traces to the provider's official pricing page
(see `PRICING_SOURCES.md`, checked 2026-12-15). No login; email is asked
only after you've seen your results, and every report has a shareable
public URL with a generated preview image.

Built for the Meterline (fictional company) Web Development Intern
take-home, Round 1. Deadline: 2026-12-21 23:59 IST.

## Quick start

```bash
npm install
cp .env.example .env.local   # fill what you have; everything is optional locally
npm run dev                  # http://localhost:3000
```

Without any env vars the calculator, manual form, results, share links and
OG images all work. The AI intake needs `GEMINI_API_KEY`; lead storage needs
Supabase vars; the report email needs Resend vars. Missing pieces degrade
gracefully — the tool never depends on the LLM.

## Checks

```bash
npm run lint
npm run typecheck
npm test        # vitest: engine + intake schema tests
npm run build
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck and tests on every
push to `main`.

## Deploy

Deploy on Vercel: import the GitHub repo, framework preset Next.js, add the
env vars below, deploy. No build settings need changing.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | For AI intake | Server-only key for plain-English intake |
| `GEMINI_MODEL` | No | Defaults to `gemini-2.5-flash-lite` |
| `INTAKE_DAILY_CAP` | No | Hard daily cap on intake calls (default 200) |
| `NEXT_PUBLIC_SUPABASE_URL` | For lead storage | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | For lead storage | Server-only; inserts into `leads` |
| `RESEND_API_KEY` | For report email | Transactional email |
| `LEAD_FROM_EMAIL` | For report email | Verified sender, e.g. `TokenTrim <reports@yourdomain>` |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical URL used in emailed report links |

## Where things live

- `lib/pricing.ts` — model catalogue, 6 providers, official prices
- `lib/engine.ts` — deterministic cost engine (lever order documented at top)
- `lib/intake.ts` — intake prompt + zod schema validation
- `app/api/intake` — LLM endpoint with rate limit + daily cap
- `app/api/leads` — lead capture (Supabase + Resend, demo-mode fallback)
- `app/report/[id]` — shareable report + dynamic OG image
- Root `*.md` files — architecture, build log, pricing sources, model
  tiers, prompts, GTM, unit economics, metrics, landing copy, retro
