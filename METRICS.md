# Metrics

## North Star metric

**Qualified savings reports per week** — reports generated where
estimated savings exceed $200/month. It captures the whole point of
the tool (finding real waste for real workloads) and predicts revenue
better than visits or raw reports, because only meaningful savings
produce calls. Daily active users is the wrong metric for a tool people
use a few times a year; weekly qualified reports matches the usage
rhythm (invoice day, price-change day, launch day).

## Input metrics that drive it

1. **Report completion rate** — landing visits → reports generated.
   Target 40%. Driven by intake quality and form friction.
2. **Share/save rate** — reports → shared links or email captures.
   Target 30%. Driven by results-page surprise and OG preview quality.
3. **Qualified share** — reports with >$200/month savings as a share of
   all reports. Driven by who distribution reaches; a viral post to
   hobbyists can inflate reports while diluting this.

Guardrails: intake failure rate (fallback shown), median time to
report, % of reports with verdict "already-efficient" (honesty check —
if it is near zero, we are inventing savings).

## Instrument first

Privacy-light, event-based analytics (e.g. Plausible or PostHog):
`landing_view`, `intake_submitted`, `intake_fallback`,
`report_generated` (with savings band, never raw workload),
`report_shared`, `lead_captured` (with spend band), `call_offered`.
No workload text, no emails in analytics payloads.

## What number would make me change direction

- Report completion under 25% after 1,000 visits → the form/intake is
  the product problem; rebuild intake before more distribution.
- Share/save under 10% → results page is not screenshot-worthy; redesign
  before launch posts.
- Qualified share under 10% with healthy completion → wrong audience;
  shift distribution from general AI communities to places where bills
  are discussed (FinOps, founder groups).
- Zero calls from 20 high-savings reports → the offer, not the tool,
  is broken; interview those users before building anything else.
