# Landing copy

## Hero
**Headline (7 words):** Your LLM bill is lying to you.
**Subheadline (22 words):** Most teams send every request to a frontier model and never revisit it. See what your workload should actually cost, in seconds.
**Primary CTA:** Calculate my savings
**Secondary CTA:** Fill the form for me (plain-English intake)

## Social proof block (mocked — labelled as mocked in the UI if used)
> "We were paying frontier prices for ticket tagging. TokenTrim found
> $1,900/month we didn't know we were wasting." — *Mocked quote,
> placeholder until real users exist.*
> Logos row: mocked/omitted at launch. Do not fake customer logos.

## FAQ
**Is my data stored?**
Your workload description is sent to an LLM only to fill the form, and
is not stored. Form state lives in your browser. If you save a report
by email, we store your email, optional company, spend band and the
report itself so we can send you the link. Shared report URLs contain
the workload and savings, never your email or company.

**How accurate is this?**
Prices are each provider's published list rates, checked 2026-12-15 and
cited in PRICING_SOURCES.md. Token counts you enter (or the AI guesses,
badged for your review) drive the estimate, so treat the output as a
well-sourced estimate, not an invoice. Long-context surcharges, peak
pricing and cache storage fees are flagged where they apply.

**Do I need an account?**
No. No login, no API key from you, ever. Email is optional and asked
only after you've seen your results.

**Why is it free?**
TokenTrim is built by Meterline, which sells committed-use LLM capacity
at a discount and a routing gateway. If your report shows big savings,
Meterline is one way to capture more of them. The calculator itself
stays free and provider-neutral.

**Will switching models hurt quality?**
Recommendations respect the quality bar you set per workload line, and
tiers are defended in MODEL_TIERS.md. Still, validate any downgrade on
your own eval set before switching production traffic — benchmarks
don't know your users.

## Results-page copy rules
- Savings over $1,000/month: surface Meterline prominently.
- Savings under $50/month: say the setup is already efficient, offer
  price-drop alerts instead. Never invent savings.
