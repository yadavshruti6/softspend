# Model Tiers — quality bars per task

The engine never recommends a model on price alone. Every catalogue model has a **capability score** (3 = frontier-class, 2 = strong mid, 1 = small/fast), and every (task, quality) pair has a **minimum capability**. Downgrade candidates are only models at or above that minimum; the cheapest of those wins. This file justifies the scores and the bars.

## Capability assignments

Evidence used, in order: (1) the provider's own positioning on its official pricing/model pages (read 19 Dec 2026), (2) the Artificial Analysis Intelligence Index — a public composite of knowledge-work, coding, science and general evaluations — where a December 2026 score is publicly reported, (3) size class within the provider's line-up. Scores are deliberately coarse (3 buckets): pretending to rank models to two decimal places would be false precision, and index scores move with effort settings and version updates.

| Model | Size class | Capability | Justification |
|---|---|---:|---|
| GPT-6.2 Sol | flagship | 3 | OpenAI flagship tier; AA Index ≈54–57 (Dec 2026 reports) |
| GPT-6.1 Terra | mid | 2 | AA Index ≈51 — strong, below flagship |
| GPT-6 Luna | small | 1 | AA Index ≈28; OpenAI's cheapest/fastest tier |
| Claude Opus 5.5 | flagship | 3 | "Long-running agentic coding and knowledge work" (Anthropic); AA ≈55–59 |
| Claude Sonnet 5.5 | mid | 3 | Mid-priced but AA ≈55, in flagship range; Anthropic: "best combination of speed and intelligence". Scoring it 2 would let the engine "downgrade" frontier work to it on price alone — it earns 3, which is also why it is often the frontier recommendation |
| Claude Haiku 5.5 | small | 2 | Anthropic positions it for "classification, extraction, and routing"; AA ≈37, well above other small models |
| Gemini 4 Carbon | flagship | 3 | Google: "most capable reasoning model"; AA ≈55–60 |
| Gemini 3.8 Flash | mid | 2 | Google: "most intelligent Flash model" for agents/enterprise, priced as mid |
| Gemini 3.5 Flash-Lite | small | 1 | Google: "cost-efficient… simple data processing" |
| Mistral Large 4 | flagship | 2 | Mistral flagship, but priced like other providers' mid tiers and no public AA score in flagship range was found; scoring it 3 without evidence would manufacture frontier recommendations |
| Mistral Small 4 | mid | 1 | Cost-sensitive production tier |
| Ministral 3 3B | small | 1 | 3B edge model |
| DeepSeek V4 Pro | flagship | 2 | Open-weight flagship; public AA reports put it below closed flagships |
| DeepSeek V4.1 Flash | small | 2 | AA ≈38–41 (top permissively-licensed open model in Dec 2026 reports) — small-priced, mid capability |
| Llama 3.3 70B (Together) | flagship | 2 | Strong open-weight generalist, previous generation |
| Llama 4 Scout (Together) | mid | 1 | Efficiency-focused MoE |
| Llama 3.1 8B (Together) | small | 1 | 8B model for simple high-volume work |

Sources: provider pricing/model pages listed in PRICING_SOURCES.md; Artificial Analysis leaderboard (https://artificialanalysis.ai/leaderboards/models) as reported in December 2026 coverage. Index figures above are approximate and dated — they justify bucket placement, not fine ranking.

## Minimum capability per task × quality

| Task | Frontier | Good-enough | Cheapest |
|---|---:|---:|---:|
| Chat / support | 3 | 2 | 1 |
| Classification / extraction | 2 | 1 | 1 |
| Summarisation | 3 | 2 | 1 |
| Code generation | 3 | 2 | 1 |
| RAG / Q&A | 3 | 2 | 1 |
| Agentic | 3 | 2 | 1 |

Rationale:
- **Classification/extraction** is the one task small models have saturated — providers themselves market their smallest models for it (Anthropic on Haiku). Even "frontier" classification only needs capability 2.
- **Good-enough** still needs a strong mid model for everything else: a 3B model doing customer support chat or code generation is a quality cut disguised as a saving. The easy share still routes to a small model (below), which is where small models earn their place.
- **Cheapest** means the user explicitly accepts capability-1 models everywhere.
- **Frontier** means flagship-class for all but classification, and routing is disabled entirely.

If the user's current model is *below* the bar and every model above it costs more, the engine recommends staying and flags it as a quality decision rather than inventing a saving.

## Routing easy-share assumptions

When quality is not frontier, this share of requests is assumed easy enough for the cheapest small model: classification/extraction 70%, summarisation 60%, chat 50%, RAG/Q&A 40%, code generation 30%, agentic 20%. These are **stated assumptions, not measurements** — they reflect how much of each workload is typically templated/short/simple, and they are shown in the report ("route the easiest X%") so a user who disagrees can discount that lever. Routing only applies when it actually saves money after the downgrade step.

## Known limitations

- Capability is one number per model; real quality is task-specific (a model can be great at code and weak at extraction). Per-task scores need benchmark data per task, which is future work — the current bars are conservative to compensate.
- Tokenizers differ across providers, so the same text is not the same token count everywhere (Anthropic notes its newer tokenizer produces ~30% more tokens). The engine assumes the user's token averages carry across models; the report says estimates only.
- Reasoning/thinking tokens bill as output and vary by model and effort setting; the engine uses the user's stated output average as-is.
