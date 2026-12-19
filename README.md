# SoftSpend by Meterline — LLM API Cost Optimizer

**How much is your LLM bill overpaying?** Describe your LLM API workload in plain English — or enter it line by line — and SoftSpend shows current vs optimised monthly spend across OpenAI, Anthropic, Google (Gemini), Mistral, DeepSeek and open-weight Llama models. Savings are broken down lever by lever: model downgrade, routing easy requests to a small model, prompt caching, batch pricing, and Meterline's 20% committed-capacity discount. Each lever applies to the cost left by the previous one, so nothing is double-counted. Results are free and ungated; an email is only asked for the full report (or price-drop alerts when savings are honestly small).

Built by Shruti Yadav for the Credex Web Development Intern assignment (due 21 Dec 2026). Meterline is the fictional company in the assignment brief.

> **Honest status (19 Dec 2026):** the app is complete and verified locally (tests, lint, typecheck, production build, API smoke tests). It is **not yet deployed** — deployment is blocked on a Vercel team-access grant, so no live URL is claimed yet. Customer conversations have not happened yet (guide in CUSTOMER_CONVERSATIONS.md). Screenshots and demo video are still to be recorded (placeholders below). Earlier versions of this repo (15–19 Dec) built an AI-subscription audit after a misread of the brief; the pivot to the actual LLM-cost brief is documented in BUILD_LOG.md (Day 5) and RETRO.md.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # cost-engine + intake unit tests (Vitest)
npm run lint       # ESLint (Next.js + TypeScript rules)
npm run typecheck  # tsc --noEmit
npm run build      # production build
npm run start      # serve the production build
```

Requires Node 20+ (developed on Node 24). No API keys are required: without keys, reports/leads use a local JSON fallback (`.data/`, not durable on serverless) and plain-English intake uses a deterministic local parser that labels itself in the UI. See `.env.example` for optional Supabase, Resend and intake-LLM keys.

## How it works

1. **Intake** — describe your workload in plain English, or fill the form directly. Extracted fields are shown for review/edit before any calculation; guessed fields are marked "inferred — check". Form state persists across reloads (localStorage).
2. **Workload lines** — each line: current provider+model, requests/month, average input/output tokens, task type (chat, classification/extraction, summarisation, code generation, RAG/Q&A, agentic), quality requirement (frontier / good-enough / cheapest), repeated-prefix share, and share delayable up to 24h.
3. **Deterministic cost engine** (`src/lib/engine.ts`) — current cost from published per-token prices; then, in order: downgrade to the cheapest model meeting the quality bar for the task, routing, prompt caching at the provider's published cache rate, batch discount on the delayable share, and Meterline's 20% on top. Where a provider publishes no cache/batch rate, that lever is $0 with the reason shown.
4. **Results** — headline current vs optimised spend and annual savings, per-line breakdown with a one-sentence reason, top-3 model options per line (price, tier, trade-off), and a lever-contribution chart. Savings over $1,000/month surface Meterline prominently; under $50/month the tool says you're already lean and offers price-drop alerts instead of invented savings.
5. **Shareable report** — every calculation gets a unique `/audit/<id>` URL with a dynamic Open Graph image showing the savings figure and Twitter card tags. The shared page never contains email or company details.
6. **Lead capture** — work email, company, role and monthly LLM spend band; honeypot + rate limiting; confirmation email via Resend when configured.

## Pricing data

Every price is traced to the provider's official pricing page, checked 19 Dec 2026, in [PRICING_SOURCES.md](PRICING_SOURCES.md). Quality tiers per task are justified in [MODEL_TIERS.md](MODEL_TIERS.md). The in-product LLM intake prompt, schema and failure modes are in [PROMPTS.md](PROMPTS.md) (AI coding assistance is disclosed in RETRO.md Q4).

## Screenshots

*Placeholder — to be added after deployment (19 Dec 2026: not yet captured; no screenshot is claimed). Planned: landing + intake, workload form with inferred-field tags, results with lever chart, shareable report.*

## Demo video

*Placeholder — to be recorded after deployment (19 Dec 2026: no demo video exists yet; no link is claimed).*

## Repository docs

README · ARCHITECTURE · BUILD_LOG · DEVLOG · RETRO · TESTS · PRICING_SOURCES · MODEL_TIERS · PROMPTS · GTM · UNIT_ECONOMICS · CUSTOMER_CONVERSATIONS · LANDING_COPY · METRICS · `.github/workflows/ci.yml`
