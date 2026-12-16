# Outreach pack — working file (NOT the submission doc)

> Purpose: get 3 real 10–15 minute conversations with people who pay
> LLM API bills, by Day 4 (2026-12-18). Everything below is a template
> for Raviteja to personalise and send himself. The submission file
> `CUSTOMER_CONVERSATIONS.md` gets filled only with what real people
> actually said. Invented conversations = instant rejection.
>
> Rules for every message:
> - Personalise the first line with something true about the person
>   (their product, a post they wrote, a shared hackathon/college).
> - Offer the free report first; ask for 10 minutes, not a favour.
> - No pitch, no selling. You're learning, and say so.
> - Send 8–12 messages to land 3 conversations. Log every send below.

## Who to ask (in order of likelihood to reply)

1. People you already know shipping AI features: hackathon teammates
   now building products, college seniors with startups, freelancing
   clients, indie devs in your Discord/WhatsApp groups.
2. Indie hackers who have posted about LLM costs (X, Indie Hackers,
   r/LLMDevs, r/SaaS) — reply to their post, then DM.
3. Founders/devs in AI Discords (provider servers, Buildspace-style
   communities) who mentioned their bill or model choice.

Red flags to skip: people selling courses, "DM me for leads" accounts,
anyone who asks for money to talk.

---

## Template 1 — LinkedIn DM (connection or InMail)

> Hi [Name] — saw [specific true thing: your post about X / that
> you're building Y at Z]. I'm a 3rd-year IT student building a free
> tool that shows teams what their LLM workload *should* cost across
> providers (model downgrades, prompt caching, batch pricing) — every
> price traced to the provider's own page.
>
> Could I run your workload through it and get 10 minutes of your
> honest reaction? You get the savings report either way, no pitch,
> nothing to buy. If your setup is already optimal, the tool says so —
> that's useful feedback for me too.
>
> Happy to do it over a quick call or async here. Either way, thanks
> for building in public — [one genuine line about their work].

Shorter variant (for someone you already know):

> Hey [Name], quick one — I'm building a free LLM cost-checker for a
> take-home project and need 3 people who actually pay LLM bills to
> react to it. 10 minutes, you get your savings report free, I get
> told what's wrong with it. Up for it this week?

## Template 2 — Email

Subject options (pick one, keep under 6 words):
- `Quick LLM bill sanity check?`
- `[Their product] — 10-min cost check`
- `Free report for your LLM workload`

> Hi [Name],
>
> [One true personalised line: "Loved your write-up on …" / "We met
> at …" / "Saw you're shipping …".]
>
> I'm Raviteja, a 3rd-year IT student at Vardhaman College. For a
> take-home project I built TokenTrim, a free tool that takes a
> workload (model, monthly requests, token sizes) and shows what it
> should cost across OpenAI, Anthropic, Gemini, Mistral, DeepSeek and
> Llama — including downgrades, prompt caching and batch pricing,
> with each price cited to the provider's pricing page.
>
> The project requires me to talk to 3 real people who pay LLM bills.
> Would you give me 10–15 minutes? I'll run your workload through it
> live, send you the report either way, and mostly ask what you don't
> trust about it. No pitch — there's nothing to buy.
>
> If easier, reply here with your rough monthly spend + model and
> I'll send the report first, then we talk.
>
> Thanks,
> Raviteja
> [LinkedIn URL] · [GitHub URL]

## Template 3 — Community post (r/LLMDevs, Indie Hackers, Discord)

Title: `I built a free tool that checks if you're overpaying for LLMs — need 3 people to tell me what's wrong with it`

> Most teams pick a frontier model once and never revisit it. I built
> TokenTrim: describe your workload in plain English (or fill the
> form), and it prices it across 6 providers, then applies downgrades,
> routing, prompt caching and batch pricing in order — no
> double-counting, every price cited to the provider's own page. If
> your setup is already efficient it says so instead of inventing
> savings.
>
> It's a student take-home project, and I need 3 real conversations
> with people who pay LLM bills. If you'll give me 10–15 minutes of
> honest reaction, I'll run your workload through it and send you the
> report either way.
>
> Live tool: [DEPLOYED URL — add after Vercel deploy]
>
> What I'd love to know: does the number surprise you, and what would
> you need to see before you'd act on it?

Posting notes: read each community's self-promo rules first; post in
feedback/showcase threads where required; reply to every comment;
never post the same text twice in one community.

---

## Interview guide (10 questions, ~12 minutes)

Before: ask permission to take notes/quotes ("Can I quote you by role
only, no name, in my project write-up?"). Note role, company stage,
approx monthly LLM spend. Screen-share the tool, run *their* workload.

1. What do you run on LLM APIs today, and roughly what does it cost
   per month? (Get a band if not an exact number.)
2. How did you pick your current model? When did you last revisit
   that choice?
3. Have you tried a smaller model, prompt caching, or batch pricing?
   What stopped you — quality fear, time, or not knowing the saving?
4. (Show their report.) What's your first reaction to the headline
   number — believable, too good, too small to care?
5. Which line of the breakdown do you trust least, and why? What
   evidence would change your mind?
6. The tool assumes 70% of easy requests can route to a small model
   and that a repeated prefix stays warm. Do those assumptions hold
   for your workload?
7. If this said "switch model X to Y and save $Z/month", what would
   you actually do next — ignore it, test it, ask your team? What
   would the test look like?
8. What does your current bill review process look like — who owns
   it, how often, what tool (if any) do you use?
9. What's missing here that would make this useful to your team
   weekly, not just once?
10. Who else pays an LLM bill and would have strong opinions about
    this? Can I say you sent me?

Close: thank them, send the report link the same day, ask if you may
follow up once. Within 30 minutes, write up: 3+ direct quotes, the
most surprising thing, and one product change it suggests — straight
into `CUSTOMER_CONVERSATIONS.md`.

## Send log (fill as you go)

| Date | Person (role/company) | Channel | Replied? | Conversation date |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |
