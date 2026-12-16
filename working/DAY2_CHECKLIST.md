# Day 2 checklist — Raviteja's steps (deploy day)

Deadline: **21 Dec 2026, 23:59 IST**. Do these in order; each block is
copy-paste ready. Local code is already green (27 tests, build OK).
Nothing here needs money — every service below has a free tier.

---

## 1. GitHub: create the public repo and push (~5 min)

1. Go to https://github.com/new — name it `tokentrim`, **Public**,
   do NOT add a README/.gitignore (the repo already has them).
2. In the project folder run:

```bash
cd ~/workspace/credex-meterline
git remote add origin https://github.com/thisisraviteja1/tokentrim.git
git branch -M main
git push -u origin main
```

3. Open the repo → **Actions** tab → confirm CI is green
   (lint + typecheck + tests). If red, read the log before anything
   else — do not deploy on red CI.

## 2. Gemini API key (~3 min)

1. Go to https://aistudio.google.com/apikey → **Create API key**
   (free tier is enough; intake is capped at 200 calls/day in code).
2. Copy the key. You will paste it into Vercel in step 4 — never
   commit it, never paste it in chat.

## 3. Supabase: project + `leads` table (~7 min)

1. https://supabase.com → New project (free tier), name `tokentrim`,
   pick a region near India (e.g. Mumbai/Singapore).
2. Open **SQL Editor**, paste and run:

```sql
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  company text,
  role text,
  monthly_spend_band text not null,
  savings_per_month numeric not null,
  report_slug text not null
);

-- The app writes with the service-role key (server-only), which
-- bypasses RLS. Enable RLS and add NO public policies, so the anon
-- key can never read or write leads from a browser.
alter table public.leads enable row level security;
```

3. Go to **Project Settings → API** and copy:
   - Project URL → becomes `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` secret key → becomes `SUPABASE_SERVICE_ROLE_KEY`
     (treat like a password; server-side only, never in chat/code)

## 4. Resend: sender for the report email (~5 min)

1. https://resend.com → sign up (free tier: 100 emails/day).
2. **API Keys → Create** → copy → becomes `RESEND_API_KEY`.
3. Sender address: without your own domain, use Resend's test sender
   `onboarding@resend.dev` as `LEAD_FROM_EMAIL` for the demo
   (note: test sender only delivers to your own Resend account email —
   fine for the take-home demo; mention it in the walkthrough if
   asked). If you add a domain later, verify it under **Domains**
   and switch `LEAD_FROM_EMAIL` to e.g. `reports@yourdomain.com`.

## 5. Vercel: deploy + env vars (~7 min)

1. https://vercel.com → **Add New → Project** → import
   `thisisraviteja1/tokentrim`. Framework preset: Next.js (auto).
   Do not deploy yet — first add env vars.
2. **Environment Variables** — add all of these (Production):

| Name | Value |
|---|---|
| `GEMINI_API_KEY` | from step 2 |
| `GEMINI_MODEL` | `gemini-2.5-flash-lite` |
| `INTAKE_DAILY_CAP` | `200` |
| `NEXT_PUBLIC_SUPABASE_URL` | from step 3 |
| `SUPABASE_SERVICE_ROLE_KEY` | from step 3 |
| `RESEND_API_KEY` | from step 4 |
| `LEAD_FROM_EMAIL` | `onboarding@resend.dev` (or your verified sender) |
| `NEXT_PUBLIC_SITE_URL` | set after first deploy (step 6) |

3. Click **Deploy**. Wait for the production URL
   (e.g. `https://tokentrim.vercel.app`).

## 6. Set the site URL and redeploy (~2 min)

1. Vercel → Project → **Settings → Environment Variables** → set
   `NEXT_PUBLIC_SITE_URL` to your production URL (no trailing slash).
2. **Deployments → ⋯ → Redeploy** (env changes need a redeploy).
   This makes share links and OG images use the real domain.

## 7. Smoke-test the live site (~10 min)

- [ ] Landing loads; run the default workload → results show.
- [ ] Plain-English intake: paste a workload description → form
      fills with "AI guess" badges; edit one field; calculate.
- [ ] Break intake on purpose: gibberish text → manual fallback
      message appears, calculator still works.
- [ ] Save report with your own email → row appears in Supabase
      **Table Editor → leads**; email arrives (check spam).
- [ ] Copy share link → open in a private/incognito window → report
      loads without login; paste link into a WhatsApp/LinkedIn draft
      to see the OG preview card.
- [ ] Phone check: open the URL on your phone; form usable, no
      horizontal scrolling.

## 8. Lighthouse on the deployed URL (~5 min)

Chrome → DevTools → **Lighthouse** → Mobile → Performance,
Accessibility, Best Practices → Analyse. Targets: Performance ≥85,
Accessibility ≥90, Best Practices ≥90. Screenshot the scores for the
submission. (Local audit already fixed favicon, focus states, tap
targets, table headers and meta — deployed numbers are the ones that
count, so measure there.)

## 9. Start outreach today (Day 2, not Day 4)

Open `working/outreach-pack.md`. Send 8–12 personalised messages
today/tomorrow to land 3 conversations by 18 Dec. Log every send in
the table at the bottom of that file.

## 10. Before you sleep

- [ ] CI green on GitHub, live URL works, one real lead row saved.
- [ ] `git log` shows commits on 15 + 16 Dec (need ≥5 distinct days
      by 21 Dec — commit something real every day).
- [ ] Tomorrow (Day 3): intake prompt iteration — feed it 10 messy
      descriptions, log what breaks in `PROMPTS.md`.
