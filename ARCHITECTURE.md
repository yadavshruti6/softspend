# Architecture

## Stack
- **Next.js (App Router) + React + TypeScript** — one codebase for landing, form, results, shareable report and API routes.
- **Tailwind CSS v4** — utility styling, no component library.
- **Vitest** — unit tests for the audit engine.
- **Supabase (Postgres via PostgREST)** — production storage for audits and leads, accessed server-side with the service-role key (no client keys, RLS on, no public policies).
- **Resend** — transactional confirmation email.
- **Vercel** — deployment target. **GitHub Actions** — CI (lint, typecheck, tests, build).

## Data flow
```
Browser ── POST /api/audits {inputs[]} ──▶ validate ──▶ auditAll() ──▶ store audit (id)
   ▲                                                                    │
   └────────────── {id, result} ◀───────────────────────────────────────┘
Browser ── GET /audit/<id> ──▶ getAudit(id) ──▶ server-rendered report + OG metadata
Browser ── POST /api/leads {email, company, auditId, website(honeypot)}
              ──▶ rate limit ──▶ honeypot check ──▶ Resend email ──▶ store lead
```

## Key modules
- `src/lib/pricing.ts` — typed pricing catalogue for 8 tools (plans, billing model, usage tier, official source URL). Single source of truth; traced in PRICING_DATA.md.
- `src/lib/audit.ts` — pure audit engine. `validateInput`, `auditTool`, `auditAll`. No I/O, fully deterministic, unit-tested. Candidate-verdict generation + confidence-weighted selection; one headline verdict per tool so savings never double-count; duplicate-tool consolidation surfaced as notes, not counted savings.
- `src/lib/store.ts` — storage adapter: Supabase REST when keys exist, local JSON under `.data/` otherwise (dev only, documented as non-durable). Also owns the Resend confirmation-email call with an honest `skipped-no-key` status.
- `src/app/page.tsx` — landing + multi-tool spend form + inline results + lead form.
- `src/app/audit/[id]/page.tsx` — shareable report, `generateMetadata` for OG/Twitter cards including the savings figure.
- `src/components/Results.tsx`, `src/components/LeadForm.tsx` — shared result rendering and lead capture (honeypot field included).

## Design decisions
- **Engine first, UI second.** The verdict logic is the product; it is pure and tested before any styling concerns.
- **Comparable-tier alternatives only.** A cheaper alternative must be in the same category (coding / general / builder), serve the stated use case, and sit at or above the current plan's usage tier — otherwise the "saving" is manufactured by comparing a pro tier to an entry tier.
- **Confidence is explicit.** Seat math and published annual discounts are high confidence; same-allowance downgrades and overage flags are medium; vendor switches and top-tier trials are low and never headline over a higher-confidence fix.
- **No email gate on results.** Lead capture is only for the emailed full report, per the brief and because gating destroys trust in a savings claim.
- **Honest fallbacks.** Without Supabase/Resend keys the app still runs end-to-end locally and reports exactly which production step was skipped, instead of pretending.
- **Abuse protection.** Honeypot field + in-memory per-IP rate limit on lead submission; input validation and a 20-tool cap on audits; audit IDs are unguessable UUID fragments.

## Known limitations
- In-memory rate limiting resets per serverless instance; production hardening would move it to the database or edge middleware.
- Credit consumption is modelled as list-price comparison, not per-token simulation.
- Pricing is a dated snapshot (15 Dec 2026), not a live feed.
