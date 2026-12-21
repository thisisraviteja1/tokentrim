# Dev log

Engineering notes and known issues. The dated, day-by-day record
(hours, what shipped, what I learned) is in `BUILD_LOG.md`; this file
is the engineering side of it: state of the checks, bugs found late,
and limits I know about but did not fix.

## State at submission (21 Dec 2026)

- Tests: 33 passing (`npm test`, vitest), listed in `TESTS.md`.
- CI: `.github/workflows/ci.yml` runs lint, typecheck and tests on every
  push to `main`.
- Live: https://tokentrim-zeta.vercel.app, intake model
  `GEMINI_MODEL=gemini-3.5-flash-lite` (code default is
  `gemini-2.5-flash-lite`).
- Lighthouse on the live URL, 21 Dec: 100 / 100 / 100 / 100
  (Performance, Accessibility, Best Practices, SEO), mobile and desktop.
  Screenshots in `docs/screenshots/`.

## Bug found on submission day: the brief's own example failed intake

**Symptom.** The example from the brief, "We run a support bot on
GPT-4-class models, about 40k chats a month, long system prompt, and a
nightly job that tags 200k tickets", returned 502 from `/api/intake`
on the live site every time, and the UI fell back to the manual form.
It was also the textbox placeholder, so it was the input a reviewer
was most likely to try.

**Narrowing it down (live calls).** "GPT-4-class" on one line: 200.
The nightly job alone: 200. Two lines both naming GPT-5.5: 200.
"GPT-4-class" plus a second job: 502, every time. So neither the model
mapping nor two-line output was the problem by itself; the combination
was.

**Cause (best explanation, not confirmed from logs).** The route
swallowed the error, so the real reason was invisible. The live model
is a Gemini 3.x model, which spends part of `maxOutputTokens` on
thinking; the cap was 1,200. The harder input (map "GPT-4-class", then
split two jobs) plausibly used enough thinking that the JSON was cut
off and failed schema validation.

**Fix (c7c07cf).** `maxOutputTokens` 1,200 → 4,096, and the route now
logs the Gemini HTTP status or `finishReason` on failure (never the
user's text). Worst case is about $0.002 per call, so the 200/day cap
still keeps spend under $0.50/day. After the redeploy the brief's
example returned 200 with both lines extracted, confirmed on the live
URL.

**Lesson.** The catch-all that hid the error was the real bug. A
fallback that keeps the product working is right; one that also
throws away the reason makes the failure undebuggable.

## Known issues and limits (not fixed)

1. **Ambiguous volumes are not flagged.** "A nightly job that tags 200k
   tickets" is extracted as 200,000 requests/month, but it could mean
   200k per night (about 6M/month). The value is editable, but
   `requestsPerMonth` was not marked as an AI guess here.
2. **Share links are long and cannot be revoked.** The workload is
   encoded in the URL. Supabase stores each lead with its slug, but
   short stored ids are not built.
3. **Lead form does not ask for role.** The brief lists optional
   company, role and spend band. The API accepts `role`, but the UI
   only asks for email and company; the spend band is derived from the
   calculated bill instead of asked.
4. **Rate limiting is in memory.** It resets on deploy and is per
   serverless instance. The daily cap is the real cost guard; Upstash
   or Redis would be the next step.
5. **Prices are a snapshot.** Checked 2026-12-15 (see
   `PRICING_SOURCES.md`); nothing re-checks them automatically.
6. **Live intake latency varies.** Live intake latency varies (4.8–11.1s observed 21 Dec); past the 15s route limit the app falls back to the manual form with a clear message. Raising the timeout to ~25s is the planned fix post-submission.
