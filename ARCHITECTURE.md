# Architecture

## Stack
- **Next.js (App Router) + React + TypeScript** — landing, intake, workload form, results, shareable report and API routes in one codebase.
- **Tailwind CSS v4** — utility styling, no component library.
- **Vitest** — unit tests for the cost engine and intake validation/parser.
- **Supabase (Postgres via PostgREST)** — production storage for reports and leads, server-side service-role key only (RLS on, no public policies). Without keys, a local JSON fallback under `.data/` is used and labelled non-durable.
- **Resend** — transactional confirmation email when configured.
- **Vercel** — deployment target (not yet deployed; team-access grant pending). **GitHub Actions** — CI (lint, typecheck, tests, build).

## Data flow
```
Browser ── POST /api/intake {text} ──▶ rate limit ──▶ LLM (only if key set,
   ▲                                     │              budget-capped) or
   │                                     │              deterministic local parser
   └──── {lines, source, message} ◀──────┘   (schema-validated either way)
        user reviews/edits lines (inferred fields marked)
Browser ── POST /api/audits {inputs[]} ──▶ validate ──▶ optimiseAll() ──▶ store report (id)
   ▲                                                                          │
   └──────────────────── {id, result} ◀───────────────────────────────────────┘
Browser ── GET /audit/<id> ──▶ getAudit(id) ──▶ server-rendered report + OG/Twitter metadata
Browser ── GET /audit/<id>/opengraph-image ──▶ dynamic PNG with savings figure
Browser ── POST /api/leads {email, company, role, spendBand, auditId, website(honeypot)}
              ──▶ rate limit ──▶ honeypot ──▶ Resend email ──▶ store lead
```

## Modules
- `src/lib/models.ts` — catalogue: 17 models, 6 providers, prices, cache/batch availability, capability scores, task/quality bars, routing shares. Single source of truth; PRICING_SOURCES.md and MODEL_TIERS.md document it.
- `src/lib/engine.ts` — pure deterministic cost engine. No I/O, no LLM. Lever order: downgrade → routing → caching → batch → Meterline 20%, each applied to the remaining cost so savings telescope (sum of levers = total savings; proven by test).
- `src/lib/intake.ts` — intake prompt, JSON schema, strict output validation, deterministic local parser with inferred-field marking.
- `src/lib/store.ts` — storage adapter (Supabase or local JSON) + Resend email. Reports store only workload inputs + result, never email/company, so share URLs cannot leak lead data.
- `src/app/page.tsx` — landing + intake + workload editor (localStorage persistence) + results + share link + lead form.
- `src/components/Results.tsx` — headline, verdict banners, lever chart (CSS bars), per-line breakdown, top-3 options table.
- `src/app/audit/[id]/` — shareable report page + `opengraph-image.tsx` (dynamic OG image via `next/og`).

## Key decisions
- **Deterministic engine, LLM only at the edges.** Money math must be auditable and reproducible; an LLM is used (optionally) only to turn prose into structured inputs, and its output is schema-validated and user-reviewed before any calculation. The tool works fully with AI off.
- **No double-counting by construction.** Levers are sequential transformations of one cost figure, not independent percentage claims added together.
- **$0 levers with reasons.** Where a provider publishes no cache/batch rate, the lever is zero and the report says why — the alternative (assuming a discount) is how savings tools lose trust.
- **Ungated results.** Email is asked only for the full report / price-drop alerts, after value is shown.
- **Honest-low verdict.** Under $50/month of savings, the product says so and offers price-drop alerts instead of pushing a migration.

## Abuse & cost controls
- Intake: 4,000-character input cap; 10 requests/hour/IP; LLM path only with `INTAKE_LLM_API_KEY`, hard daily spend cap (`INTAKE_DAILY_BUDGET_USD`, default $1/day, estimated pre-flight), 15s timeout, schema validation, local-parser fallback on any failure.
- Leads: honeypot field, 5 submissions/10 min/IP, strict email validation, length caps, spend-band allowlist.
- Audits: 1–20 lines, full numeric/enum validation server-side.
- Rate limits and the spend cap are in-memory (per server instance) — adequate for an MVP, documented as such; a shared store (e.g. Upstash) is the production upgrade.

## Environment variables
See `.env.example`: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `RESEND_FROM`, `NEXT_PUBLIC_SITE_URL`, optional `INTAKE_LLM_API_KEY` / `INTAKE_LLM_BASE_URL` / `INTAKE_LLM_MODEL` / `INTAKE_DAILY_BUDGET_USD`. No secrets are committed.
