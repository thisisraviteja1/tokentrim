# Retro

## 1. A decision I reversed during the week, and what changed my mind

The model catalogue. I started expecting to list the small/cheap models I knew by name (GPT-5 mini/nano class, Llama on Groq). When I checked official pricing pages in December 2026, several of those were deprecated or enterprise-only, so a catalogue built from memory would have priced models nobody can buy. I weighed "more models looks complete" against "every price must be buyable today" and landed on a rule instead: per provider, list the current flagship, mid and smallest publicly priced models, each traced to the provider's own pricing page in PRICING_SOURCES.md. TokenTrim's whole promise is "what should this cost" — one dead model with a confident price breaks that promise faster than a missing model does. The reversal cost me breadth; it bought the only thing this product sells, which is trust in the number.

## 2. The hardest bug I hit, and how I found it

The intake extractor. The prompt says "return only JSON", and the first parser believed it. Real inputs broke it in stages, each one caught by a test I wrote from a failing input: percent shares like "60" for 0.6 needed percent handling and rounding (Day 3); prose containing braces before the JSON broke extraction, so the parser now scans for balanced JSON candidates, string-aware (Day 4); right answers with wrong spelling — "GPT-5.5", "FRONTIER", "summarization" — were rejected by strict enums, so spelling is now normalised before meaning is validated, while unknown models are still rejected (Day 5). Tests went 29 → 31 → 33 across those fixes. The lesson: "return only JSON" is a request, not a guarantee — the parser and validator have to survive real model output.

## 3. How my intake prompt evolved

Version 1 was one instruction: read the workload, return JSON. It worked on clean demo inputs and failed on the inputs real users type. Each failure became a prompt or parser change, recorded in PROMPTS.md: percent-style shares taught the schema to read values above 1 as percents; a reply with prose before the JSON taught the extractor to scan for balanced JSON instead of trusting the whole reply; casing and spelling variants taught the validator to normalise spelling before judging meaning. The design rule that survived every version: the LLM only extracts a workload into JSON, and a deterministic engine — tested, boring, exact — does every calculation. That split is why the results are reproducible, why the "already efficient" answer can be trusted, and why the tool still works when the AI intake is down. On deploy day the live intake failed once more (a configured model name that was unavailable); correcting the model variable in Vercel and re-verifying on the live URL closed it.

## 4. How I used AI coding tools

I built TokenTrim with Muse (an AI coding agent) under my direction: it scaffolded the app, drafted the pricing catalogue from official pages I had it research, wrote the engine and tests, and drafted these docs. What I did not trust it with: customer conversations (real people only — I do those myself), final pricing numbers (spot-checked against official pages), and any invented experience or metrics. One time it was wrong and I caught it: the first intake parser trusted the model to return clean JSON; my own failing test inputs (percent shares, prose before JSON, spelling variants) proved it wrong three times, and each fix is in the test suite.

Customer conversations, honestly: I reached 8 builders on LinkedIn on 20 Dec; 2 replied with initial interest, and by submission time 0 had completed a full conversation. Replies were slower than my 6-day window. I chose to submit the real count rather than pad it — details in CUSTOMER_CONVERSATIONS.md.

## 5. Self-rating (1–10)
- **Discipline: 7/10** — Shipped on all 7 days, but Sunday's outreach started late because of my exam; I should have sent messages on Day 2, not Day 6.
- **Code quality: 8/10** — Deterministic engine with 33 tests and schema-validated AI output; the intake parser needed three rounds of hardening before it survived real inputs.
- **Design sense: 6/10** — Clean and readable, Lighthouse 100s, but visually plain; a stronger visual identity is my next growth area.
- **Problem-solving: 8/10** — Caught the parser's failures with my own failing tests and fixed them in stages instead of patching symptoms.
- **Product judgment: 7/10** — Chose trustworthy pricing over a bigger catalogue and honest conversation counts over padding; underweighted how slow real user replies are.
