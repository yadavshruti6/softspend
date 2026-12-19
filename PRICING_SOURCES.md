# Pricing Sources

Every price used by the cost engine (`src/lib/models.ts`), traced to the provider's **official** pricing page. All pages were read on **19 Dec 2026**. Prices are USD per 1M tokens, standard/pay-as-you-go tier, short-context rates where a provider tiers by prompt length.

Confidence: **high** = read directly on the official page on 19 Dec 2026. **medium** = official page exists but the specific rows did not render in the text fetch; corroborated by multiple December 2026 reads of that page. Anything not verified is modelled as $0 for that lever, never invented.

## OpenAI — https://developers.openai.com/api/docs/pricing (checked 19 Dec 2026)

| Model | Input | Cached input | Output | Batch |
|---|---:|---:|---:|---|
| GPT-6.2 Sol (`gpt-6.2-sol`, flagship) | $2.00 | $0.10 | $10.00 | 50% off |
| GPT-6.1 Terra (`gpt-6.1-terra`, mid) | $1.00 | $0.05 | $5.00 | 50% off |
| GPT-6 Luna (`gpt-6-luna`, small) | $0.10 | $0.01 | $0.50 | 50% off |

Notes: the pricing page lists a second, higher rate pair for long context (>272K input tokens: 2× input/cache, 1.5× output) — the engine uses short-context rates and says so. Cache writes are priced (1.25× input for 30-min, 2.5× for 12-hour) but not modelled. Batch = 50% off standard token prices with a 24h completion window (OpenAI Batch API docs). GPT-6.3 Astra ($8/$40) sits above Sol as a premium tier and is not in the catalogue.

## Anthropic — https://platform.claude.com/docs/en/about-claude/pricing (checked 19 Dec 2026)

| Model | Input | Cache read | Output | Batch |
|---|---:|---:|---:|---|
| Claude Opus 5.5 (flagship) | $4.00 | $0.20 (0.05×) | $20.00 | $2.00 / $10.00 (50% off) |
| Claude Sonnet 5.5 (mid) | $2.00 | $0.10 (0.05×) | $10.00 | $1.00 / $5.00 (50% off) |
| Claude Haiku 5.5 (small) | $0.10 | $0.01 | $0.50 | $0.05 / $0.25 (50% off) |

Notes: Haiku 5.5 rates shown are for prompts up to 100K tokens; over 100K they are 5× ($0.50/$2.50, cache read $0.05). Cache writes cost 1.25× (5-min) / 2× (1-hour) base input and are not modelled. Anthropic states batch and prompt-caching discounts stack. Claude Fable 5.2 ($8/$40) sits above Opus and is not in the catalogue.

## Google (Gemini) — https://ai.google.dev/gemini-api/docs/pricing (checked 19 Dec 2026)

| Model | Input | Context cache | Output | Batch |
|---|---:|---:|---:|---|
| Gemini 4 Carbon (flagship) | $4.00 | $0.20 | $20.00 | $2.00 / $10.00 (50% off) |
| Gemini 3.8 Flash (mid) | $0.75 | $0.075 | $3.75 | $0.375 / $1.875 (50% off) |
| Gemini 3.5 Flash-Lite (small) | $0.30 | $0.03 | $2.50 | $0.15 / $1.25 (50% off) |

Notes: Gemini 3.8 Flash pricing is introductory through 31 Dec 2026 and **doubles on 1 Jan 2027** ($1.50/$7.50, cache $0.15) — flagged in the UI wherever the model is recommended. Explicit context caching also carries a storage fee ($0.50–$1.00 per 1M tokens/hour depending on model) which is not modelled; implicit caching has no storage fee. Output prices include thinking tokens.

## Mistral — https://docs.mistral.ai/inference/pricing (checked 19 Dec 2026)

| Model | Input | Cached input | Output | Batch |
|---|---:|---:|---:|---|
| Mistral Large 4 (flagship) | $0.70 | $0.07 | $2.10 | 50% off |
| Mistral Small 4 (mid) | $0.15 | — (none published) | $0.60 | 50% off |
| Ministral 3 3B (small) | $0.10 | — (none published) | $0.10 | 50% off |

Notes: the official table literally shows "–" for cached input on Small 4 and the Ministral 3 family, so the engine counts caching as $0 on those models and says why. Batch: Mistral's batch-processing docs (https://docs.mistral.ai/inference/batch-processing) state asynchronous inference at a 50% discount. Regional (EU/US) endpoints add 10% and are not modelled.

## DeepSeek — https://api-docs.deepseek.com/quick_start/pricing/ (checked 19 Dec 2026)

DeepSeek publishes exactly two API models, so there is no third size class.

| Model | Input (cache miss) | Input (cache hit) | Output | Batch |
|---|---:|---:|---:|---|
| DeepSeek V4 Pro (flagship) | $1.32 peak / $0.66 off-peak | $0.044 / $0.022 | $3.96 / $1.98 | none published |
| DeepSeek V4.1 Flash (small) | $0.30 peak / $0.15 off-peak | $0.006 / $0.003 | $1.20 / $0.60 | none published |

Notes: the engine uses **peak** rates (conservative). Off-peak (half price) covers all hours except 01:00–04:00 and 06:00–10:00 UTC Mon–Fri. No batch API is published, so the batch lever is $0 for DeepSeek lines; the report notes off-peak scheduling as uncounted upside. Both models are open-weight.

## Open-weight Llama on Together AI — https://www.together.ai/pricing (checked 19 Dec 2026, medium confidence)

| Model | Input | Cached input | Output | Batch |
|---|---:|---:|---:|---|
| Llama 3.3 70B Instruct Turbo (flagship) | $0.88 | not verified | $0.88 | not verified |
| Llama 4 Scout (mid) | $0.18 | not verified | $0.59 | not verified |
| Llama 3.1 8B Instruct Turbo (small) | $0.18 | not verified | $0.18 | not verified |

Notes: the Llama rows did not render in the text fetch of Together's official pricing page on 19 Dec 2026 (the page is JS-driven; fine-tuning rows for the same models did render). The serverless rates above are corroborated by multiple December 2026 reads of that page, hence **medium** confidence. Because no cached-input or batch rate could be verified, both levers are counted as $0 on Together lines. Re-verify in a browser before relying on these three rows.

## Meterline discount

The 20% committed-capacity discount is **not a provider price** — it is Meterline's offer from the assignment brief, applied last on the already-optimised cost and shown as its own lever so savings are visible with and without it.

## What is deliberately not modelled

Cache-write fees, cache-storage fees, long-context rate tiers, regional/data-residency uplifts, priority/fast tiers, free tiers, negotiated discounts, and DeepSeek off-peak scheduling. Each omission is stated in the report notes where it could matter. Prices change often; this file must be re-checked before any real migration decision.
