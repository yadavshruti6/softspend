# SoftSpend

**Audit your AI tool spend in 60 seconds.** Enter what your team pays for Cursor, Muse, ChatGPT, Claude, Gemini, Windsurf, v0 and Lovable, and SoftSpend instantly shows where you're overspending — unused seats, wrong tiers, credit overage, missed annual-billing discounts, and cheaper like-for-like alternatives. Results are free and ungated; an email is only asked for the full report.

Built by Shruti Yadav for the Credex Web Development Intern assignment (due 21 Dec 2026).

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # audit-engine unit tests (Vitest)
npm run lint       # ESLint (Next.js + TypeScript rules)
npm run typecheck  # tsc --noEmit
npm run build      # production build
```

Requires Node 20+ (developed on Node 24).

## How it works

1. **Landing + spend form** (`src/app/page.tsx`) — hero, trust points, FAQ, and a multi-tool form: tool, plan, monthly spend, seats paid, team size, main use case (coding / writing / data / research / mixed).
2. **Audit engine** (`src/lib/audit.ts`, pure TypeScript, unit-tested) — generates candidate verdicts per tool (seat reduction, credits/overage vs list price, team-plan-for-one, same-allowance downgrade, top-tier trial, annual billing, cheaper alternative, right plan), then picks one headline verdict per tool so savings are never double-counted. Low-confidence vendor switches never headline over high/medium-confidence fixes.
3. **Pricing data** (`src/lib/pricing.ts`) — every plan price traced to the vendor's official pricing page in [PRICING_DATA.md](PRICING_DATA.md), checked 15 Dec 2026. No invented prices.
4. **Results** — total monthly/annual savings, per-tool breakdown with one-sentence reasoning and confidence, next-step guidance. No email gate.
5. **Shareable report** — each audit is stored with a unique ID at `/audit/<id>` with Open Graph/Twitter metadata.
6. **Lead capture** — email (+ optional company) for the full report, protected by a honeypot field and per-IP rate limiting (5 per 10 minutes).

## Production configuration (honest status)

| Capability | With keys | Without keys (current dev fallback) |
|---|---|---|
| Audit + lead storage | Supabase Postgres via REST (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`; schema in `supabase/schema.sql`) | JSON files under `.data/` — works locally, **not durable on serverless hosts** |
| Confirmation email | Resend (`RESEND_API_KEY`, `RESEND_FROM`) | Lead is stored, email step reported as `skipped-no-key` in the API response |
| Shareable links | Persist in Supabase | Persist only while the local `.data/` directory survives |

Copy `.env.example` to `.env.local` and fill in the keys to enable production behaviour. Deployment target is Vercel; set the same variables in the Vercel project settings and `NEXT_PUBLIC_SITE_URL` to the deployed origin.

## Docs

- [PRICING_DATA.md](PRICING_DATA.md) — every price, its official source URL, date checked
- [MODEL_TIERS.md](MODEL_TIERS.md) — how plan tiers are compared across vendors
- [ARCHITECTURE.md](ARCHITECTURE.md) — system design and data flow
- [BUILD_LOG.md](BUILD_LOG.md) / [DEVLOG.md](DEVLOG.md) — day-by-day build record (real dates)
- [TESTS.md](TESTS.md) — what is tested and how to run it
- [PROMPTS.md](PROMPTS.md) — AI prompts used, disclosed honestly
- [GTM.md](GTM.md), [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md), [METRICS.md](METRICS.md), [LANDING_COPY.md](LANDING_COPY.md)
- [CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) — interview guide and outreach template (conversations pending, not fabricated)
- [RETRO.md](RETRO.md) — retrospective (updated at the end of the build)

## AI usage disclosure

This project was built with **Muse (Meta's AI agent)** assisting Shruti Yadav: research, code generation, tests and documentation were produced with Muse under her direction and reviewed against the assignment brief. Pricing figures were researched from official vendor pages and cross-checked; no customer conversations, testimonials, metrics or prices were fabricated. See [PROMPTS.md](PROMPTS.md).
