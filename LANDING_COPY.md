# Landing Copy

The live page copy, kept here so it can be reviewed and A/B tested without reading JSX. Meterline is the fictional company from the brief.

## Hero
- Eyebrow: **SoftSpend by Meterline**
- H1: **How much is your LLM bill overpaying?**
- Sub: Describe your LLM API workload — or enter it line by line — and see what you'd pay with the right model, routing, prompt caching, batch pricing and Meterline's 20% committed-capacity discount. Free, no email needed to see results.
- Trust line: Prices checked against official provider pages on 19 Dec 2026 · OpenAI, Anthropic, Google, Mistral, DeepSeek and open-weight Llama · Every lever shown separately, nothing double-counted.

## Plain-English intake
- H2: **Describe your workload in plain English**
- Helper: We'll turn it into editable workload lines below. Anything we had to guess is marked "inferred — check". Prefer typing numbers? Skip this and use the form — it works without AI.
- CTA: **Extract workload lines** · secondary: **Try an example**
- Honesty label (local parser): "Parsed locally without AI (deterministic keyword parser — no LLM key is configured on this deployment). Fields marked inferred are guesses: please review and edit every line before calculating."

## Workload form
- H2: **Your workload lines**
- Per line: label, current model (grouped by provider, with $/1M in/out), task type, quality requirement, requests/month, avg input/output tokens, repeated-prefix share %, delayable-up-to-24h %.
- CTAs: **+ Add workload line** · **Calculate my savings**

## Results
- Headline: **Current vs optimised LLM API spend — $X/mo → $Y/mo. Save $Z/month · $W/year · P% of current spend**
- Lever chart: **Where the savings come from** — "Levers apply in order — downgrade, routing, caching, batch, then Meterline — each on the cost left by the previous one, so nothing is double-counted."
- Per line: one-sentence reason, now → optimised, top-3 model options (price, tier, trade-off), $0-lever explanations where a provider publishes no cache/batch rate.
- **>$1,000/mo savings:** "You're leaving over $X/month on the table — Meterline can capture it" + committed-capacity explanation + full-report lead form.
- **<$50/mo savings:** "Honestly? You're already running lean." + "We won't invent savings that aren't there." + price-drop alert signup.
- Share: **Share this report** — "The shared page shows only the workload and savings — never your email or company."

## Lead capture
- Report variant: **Get the full report by email** — work email, company (optional), role (optional), monthly LLM spend band.
- Price-drop variant: **Get price-drop alerts** — "we'll alert you when model prices drop or a cheaper option clears your quality bar."

## How-it-works section
Five numbered levers (downgrade, routing, caching, batch, Meterline) with one line each, closing: "Each lever applies to the cost left by the previous one, so savings are never double-counted. If we find under $50/month, we'll say so instead of inventing savings."

## Deliberately absent
Customer logos, testimonials, user counts, aggregate savings claims. SoftSpend has none yet, and inventing them would undermine the one thing the product sells — trustworthy numbers.
