# Unit economics

Rough numbers beat no numbers. All assumptions stated; change them and
the conclusions move — that is the point of writing them down.

## What a converted customer is worth

Assumptions: Meterline sells committed-use capacity at 20% off list and
keeps a 15% gross margin on routed/committed volume (buys capacity
wholesale, sells convenience + routing). A converted customer routes
$3,000/month of list-price-equivalent volume (a team whose report showed
>$1,000/month savings typically spends several thousand).

- Monthly gross profit per customer: $3,000 x 15% = **$450**
- Expected lifetime: 18 months (startup churn is real)
- **LTV (gross profit) ≈ $8,100**

Sensitivity: at $1,000/month volume LTV is ~$2,700; at $10,000/month it
is ~$27,000. The tool must therefore qualify on spend, not just clicks —
hence the spend band on the lead form and the >$1,000/month savings
threshold for surfacing Meterline.

## Cost to run the tool

- Intake LLM: Flash-Lite, capped at 200 calls/day by default; worst
  case cents per day, hard ceiling far under $5/day.
- Hosting/DB/email: free tiers at launch; ~$25–50/month at 10k
  reports/month. Per-report marginal cost is effectively the intake
  call: under $0.001.
- Real cost is founder time: pricing updates when providers change
  rates. Budget 2 hours/month; automate diffing later.

## CAC by channel (GTM.md)

| Channel | Cost assumption | Expected CAC (per email lead) |
|---|---|---|
| Show HN / Product Hunt | 1 day of launch work | ~$0–2 |
| SEO/content pages | 5 posts x 3 hours | ~$5–15 amortised |
| Community seeding | 30 min/day | ~$3–10 |
| Share loop (OG reports) | Built once | ~$0 marginal |
| Price-change posts | 1 hour per event | ~$2–5 |

Blended target: **under $15 per email lead, under $150 per booked call**
with a high-savings workload.

## Conversion rates needed

Funnel: report → email (15%) → high-savings qualified (25% of emails)
→ call booked (30%) → paying customer (20%).

Per 1,000 reports: 150 emails → ~38 qualified → ~11 calls → ~2.2
customers → ~$17,800 LTV gross profit. Tool running cost for those
1,000 reports is a few dollars. The model is profitable at almost any
conversion rate *if* LTV assumptions hold; the binding constraint is
qualified volume, not margin. Break-even on a $150 CAC-per-call budget
needs call→customer conversion above ~2% at $8,100 LTV — a low bar.
The real risk is LTV: if margin is 5% not 15%, or lifetime is 6 months
not 18, LTV falls to ~$900 and CAC discipline starts to matter.

## What would have to be true for $1M ARR in 18 months

$1M ARR = ~$83k/month revenue. At 15% margin on routed volume,
Meterline needs ~$555k/month of routed list volume — e.g. ~185
customers at $3,000/month, or ~55 at $10,000/month. At the funnel above
(2.2 customers per 1,000 reports), 185 customers need ~84,000 reports
over 18 months — ~4,700/month, growing. That requires the share loop
and price-change content to compound, plus at least one distribution
partnership (e.g. an AI dev-tool newsletter or a provider marketplace
listing). Plausible, not automatic: the tool alone does not get there
without the benchmark-data channel in GTM.md.
