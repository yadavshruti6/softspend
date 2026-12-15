# Build Log

Real dates only. One entry per working day; minimum five entries by submission (21 Dec 2026).

## Day 1 — 15 Dec 2026
- Researched current pricing for all 8 tools from official vendor pages. Late-2026 changes found and reflected: Cursor is now sold via "The X Subscription" (Plus $8 / Premium $30 / Super $100 / Ultra $200; legacy Pro $20 kept for existing subscribers), Windsurf is now Devin Desktop (Pro $20, Teams flat $80), v0 Premium is sunset for new users (Plus $30 / Business $100 with identical included credits), ChatGPT Team is now Business, Claude's top tier is Ultra. Gemini and Lovable official pages read directly; other figures cross-checked across December 2026 reads of the official pages. Recorded in PRICING_DATA.md.
- Scaffolded Next.js + TypeScript + Tailwind app; verified Node 24 / npm 10 on the build machine.
- Built the audit engine as a pure module (`src/lib/audit.ts`) over typed pricing data (`src/lib/pricing.ts`): candidate verdicts (seat reduction, credits/overage, team-plan-for-one, same-allowance downgrade, top-tier trial, annual billing, cheaper alternative, right plan), confidence-weighted selection, one headline verdict per tool, duplicate-tool notes without double-counting.
- Wrote 12 unit tests. They caught three real engine flaws, all fixed: entry-tier alternatives manufacturing savings, individual plans not scaling with seats, low-confidence switches outranking high-confidence fixes.
- Built landing (hero/CTA/trust points/FAQ, responsive, SEO + OG metadata), multi-tool spend form, ungated results, shareable `/audit/<id>` report with OG tags, and lead capture (honeypot + rate limit, Supabase storage with documented local fallback, Resend confirmation email when a key exists).
- Drafted all docs: README, PRICING_DATA, MODEL_TIERS, PROMPTS, GTM, UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS (pending, with guide + template), LANDING_COPY, METRICS, ARCHITECTURE, TESTS, RETRO (interim), DEVLOG. Added `.github/workflows/ci.yml` (lint + typecheck + tests + build).
- Verified: `npm test` 12/12 pass, `npm run lint` clean, `npm run typecheck` clean, `npm run build` succeeds; manual API checks against the production build (home, audit create, share page, lead + honeypot) all behaved as documented.
- Remaining: GitHub repo push, deployment, Supabase/Resend keys for production storage/email, customer conversations, demo video, final submission. See DAY1-REPORT.md in the working folder (not part of the repo).

## Day 2 — 16 Dec 2026
- Public GitHub repository `yadavshruti6/softspend` was created empty. Push attempt of the 35-file snapshot (excluding `.github/workflows/ci.yml`) failed with 403 "Resource not accessible by integration" on the initial file: the Muse GitHub App does not yet have access to this new repository. Repository selection must be granted, then the push retried.
- Vercel deployment attempt failed with 403: the Vercel connection lacks access to team scope `shrutis-projects-4bf09c68`. Team access must be granted to the connection, then deployment retried. No live URL is claimed yet.
- Re-verified locally: tests 12/12, lint clean, typecheck clean, production build succeeds.
- Remaining before submission: Supabase/Resend production keys, at least three real customer conversations, demo video, final pricing re-verification, RETRO completion, then submission before 21 Dec 2026 23:59 IST.
