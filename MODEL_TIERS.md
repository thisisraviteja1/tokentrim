# Model tiers

Tiers are per task type: **3 = frontier** (hard reasoning, long agentic
chains, top-end code), **2 = strong mid-tier** (production chat, RAG,
extraction with nuance), **1 = small/fast** (narrow, well-specified
requests). The engine only recommends a model whose tier for the user's
task meets their quality requirement. Placements below are judgement
calls backed by provider positioning and public leaderboards; where I
had to use judgement instead of a directly comparable benchmark, I say so.

Sources used across placements:
- Provider model docs/positioning: OpenAI https://developers.openai.com/api/docs/models · Anthropic https://platform.claude.com/docs/en/about-claude/models · Google https://ai.google.dev/gemini-api/docs/models · Mistral https://docs.mistral.ai/getting-started/models/models_overview/ · DeepSeek https://api-docs.deepseek.com/quick_start/pricing · Together https://www.together.ai/models
- Artificial Analysis (independent quality/speed/price index): https://artificialanalysis.ai/leaderboards/models
- LMArena leaderboard (human preference): https://lmarena.ai/leaderboard
- SWE-bench (code): https://www.swebench.com/

## Placements (chat / classification / summarisation / code / RAG / agentic)

| Model | Tiers | Reasoning |
|---|---|---|
| GPT-5.5 | 3/3/3/3/3/3 | OpenAI flagship; top of Artificial Analysis and SWE-bench class. |
| GPT-5.4 mini | 2/2/2/2/2/2 | Mid-tier workhorse positioning; strong but below flagship on hard reasoning/agentic. |
| GPT-5.4 nano | 1/2/1/1/1/1 | Smallest tier; classification/extraction is where small models punch above their size (structured, narrow outputs). |
| Claude Opus 5.5 | 3/3/3/3/3/3 | Anthropic flagship; frontier code/agentic reputation on SWE-bench. |
| Claude Sonnet 5.5 | 3/3/3/3/3/2 | Near-frontier quality at half Opus price per provider positioning; agentic kept at 2 as a judgement call — long-horizon tool use is where Opus separates. |
| Claude Haiku 5.5 | 2/2/2/1/2/1 | Fast tier, but priced/positioned well above nano-class; code and agentic are its weak spots. Judgement call. |
| Gemini 3.1 Pro (preview) | 3/3/3/3/3/3 | Google flagship reasoning model; preview status flagged in UI data. |
| Gemini 3.8 Flash | 2/3/3/2/3/2 | Flash family strength is throughput tasks: classification, summarisation, RAG. Chat/code/agentic one notch below Pro. |
| Gemini 2.5 Flash-Lite | 1/2/2/1/2/1 | Cheapest Google tier; summarisation/RAG at 2 is a judgement call based on long-context strength of the Flash line. |
| Mistral Large 4 | 2/3/3/2/3/2 | Flagship for Mistral but priced like a mid-tier elsewhere; I do not place it frontier for chat/code/agentic against GPT-5.5/Opus-class models. This is the placement I am least certain of — validate against Artificial Analysis before launch. |
| Mistral Small 4 | 2/2/2/2/2/1 | Balanced small model with coding positioning; agentic at 1. |
| Ministral 3 3B | 1/2/1/1/1/1 | 3B edge model; classification only above tier 1. |
| DeepSeek V4 Pro | 3/3/3/3/3/2 | Frontier-class reasoning/code at low price; agentic at 2 — tool-use reliability is the common caveat in public evals. Judgement call. |
| DeepSeek V4.1 Flash | 2/3/3/2/2/2 | Very strong value tier; classification/summarisation at 3 reflects DeepSeek's structured-output strength. Judgement call. |
| Llama 3.3 70B Turbo | 2/2/2/2/2/1 | Solid open-weight generalist; below frontier closed models on hard tasks per LMArena/Artificial Analysis. |
| Llama 4 Maverick | 2/2/2/2/2/1 | Similar class to 70B; multimodal strength not scored here (text workloads only). |
| Llama 3.1 8B Turbo | 1/2/1/1/1/1 | Small open model; classification is its safe zone. |

## Honest limits

Benchmarks disagree with each other and none measure *your* workload.
Tiers are a starting filter, not a guarantee: the results page tells
users to validate a downgrade on their own eval set. If a placement is
wrong by one tier, the failure mode is recommending a model that is
cheaper but weaker than claimed — which is why "must stay frontier"
exists and why tier-3 is kept scarce.
