# Pricing sources

Every price in `lib/pricing.ts`, USD per 1M tokens, standard tier,
checked **2026-12-15**. Prices change often; the engine uses the rates
below and the UI states the checked date.

## OpenAI — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-5.5: input $5 / output $30 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-5.5 prompt caching: cached input $0.50 per 1M tokens, no separate write charge — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-5.4 mini: input $0.75 / output $4.50 / cached input $0.075 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-5.4 nano: input $0.20 / output $1.25 / cached input $0.02 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Batch API: 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Note: GPT-5.5 prompts over 272k input tokens bill higher; engine uses standard short-context rates and says so.

## Anthropic — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Opus 5.5 prompt caching: cache write (5m) $5 / cache read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Sonnet 5.5: input $2 / output $10 / cache write (5m) $2.50 / cache read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Haiku 5.5: input $0.10 / output $0.50 / cache write (5m) $0.125 / cache read $0.01 per 1M tokens (prompts up to 100k tokens; longer prompts re-price at $0.50 / $2.50) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Message Batches API: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15

## Google (Gemini) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Gemini 3.1 Pro (preview): input $2 / output $12 / cached input $0.20 per 1M tokens (prompts up to 200k; above that $4 / $18 / $0.40) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Gemini 3.8 Flash: input $0.75 / output $3.75 / cached input $0.075 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Gemini 2.5 Flash-Lite: input $0.10 / output $0.40 / cached input $0.01 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Batch API: 50% off input and output — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Notes: Gemini 3.8 Flash rate is introductory through 2026-12-31 and listed to double on 2027-01-01 — re-check before quoting January bills. Explicit-cache storage fees (per 1M tokens per hour) are not modelled; implicit caching is assumed.

## Mistral — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Mistral Large 4: input $0.70 / output $2.10 / cached input $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Mistral Small 4: input $0.15 / output $0.60 / cached input $0.015 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Ministral 3 3B: input $0.10 / output $0.10 / cached input $0.01 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Batch processing: 50% off; cached input up to 90% off input — https://docs.mistral.ai/inference/pricing — checked 2026-12-15

## DeepSeek — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- DeepSeek V4 Pro (off-peak): input (cache miss) $0.66 / output $1.98 / input (cache hit) $0.022 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- DeepSeek V4.1 Flash (off-peak): input (cache miss) $0.15 / output $0.60 / input (cache hit) $0.003 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- Notes: peak hours (01:00–04:00 and 06:00–10:00 UTC, Mon–Fri) are exactly 2x off-peak; the engine uses off-peak and labels it. DeepSeek's direct API lists only these two models, so Flash is both mid-tier and smallest. No batch discount is published, so the engine claims none. Context caching is on by default.

## Meta Llama via Together — https://www.together.ai/pricing — checked 2026-12-15
- Llama 3.3 70B Turbo: input $0.88 / output $0.88 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Llama 4 Maverick: input $0.27 / output $0.85 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Llama 3.1 8B Turbo: input $0.18 / output $0.18 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Batch API: 50% off — https://www.together.ai/pricing — checked 2026-12-15
- Note: no published prompt-cache rate for these endpoints, so the engine claims no caching saving on Llama lines. Llama on Groq moved to enterprise-only pricing in 2026, which is why Together is the hosted provider used.

## Meterline committed capacity
- Flat 20% off list price, per the assignment brief. This is an assumed
  commercial discount, not a provider price, and is always shown
  separately from engineering savings.
