# TokenTrim

- **Live URL:** https://tokentrim-zeta.vercel.app (no login)
- **Demo video:** [2-minute walkthrough on YouTube](https://youtu.be/QPhRaUKI33o) — narration is an AI text-to-speech voice, disclosed on screen.
- **Lighthouse (live URL, 2026-12-21):** Performance 100 · Accessibility
  100 · Best Practices 100 · SEO 100, on both mobile and desktop presets
  ([mobile](docs/screenshots/05-lighthouse-mobile.png),
  [desktop](docs/screenshots/05-lighthouse-desktop.png)).
- **Engineering notes and known issues:** `DEVLOG.md`

## Screenshots

All taken on the live URL in a fresh, signed-out browser on 2026-12-21.

| Home | Plain-English intake filled the form |
|---|---|
| ![Home page](docs/screenshots/01-home.png) | ![Intake form filled by AI, guesses badged](docs/screenshots/02-intake-filled.png) |

| Results | Public share page |
|---|---|
| ![Results with lever breakdown](docs/screenshots/03-results.png) | ![Shared report page](docs/screenshots/04-share-page.png) |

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

## Decisions

Five trade-offs; the full reasoning is in `ARCHITECTURE.md`.

1. **Lever order: downgrade → routing → caching → batch → committed
   capacity.** Each lever prices the bill that remains, so savings sum
   exactly to the total (asserted in tests). Caching is priced on the
   recommended model, not the one being replaced.
2. **Headline savings exclude Meterline's 20%.** It is a commercial
   offer, not an engineering saving; mixing it in would inflate the
   number people screenshot and share. It is shown separately.
3. **Off-peak DeepSeek rates, labelled.** Peak is exactly 2x; using peak
   would flatter every comparison.
4. **In-memory per-IP rate limiting plus a hard daily cap.** Zero new
   infrastructure at launch scale; it resets on deploy and isn't shared
   across regions, so the daily cap is the real cost guard.
5. **No cache saving where no cache rate is published** (Llama via
   Together). An invented discount is exactly the kind of number this
   tool exists to debunk.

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
| `GEMINI_MODEL` | No | Defaults to `gemini-2.5-flash-lite`; the live deploy sets `gemini-3.5-flash-lite` |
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
