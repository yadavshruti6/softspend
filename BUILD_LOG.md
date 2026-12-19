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
- Update (16 Dec, later): repository added to Muse GitHub App access; 35-file snapshot pushed successfully to `main` (commit 45737f3d015384c71d082fc81288b4521a67e900, after provider initial commit). `.github/workflows/ci.yml` still excluded from API push and needs web-UI upload. Vercel deploy retried and still 403: connection lacks access to team scope `shrutis-projects-4bf09c68` (team_WY1ZWsiYiAhpuVqZArFTrmda); grant that team to the Vercel connection, then retry `create_git_project`. GitHub Pages static export rejected because `/api/audits` and `/api/leads` are essential server routes. No live URL claimed yet.

## Day 3 — 17 Dec 2026
- Re-verified the full local gate at the 19:00 IST checkpoint: `npm test` 12/12 pass, `npm run lint` clean, `npm run typecheck` clean. No code changes were needed; the audit engine, landing, shareable reports and lead capture remain as shipped on Day 2.
- Deployment is still the open permission step: the Vercel connection lacks access to team scope `shrutis-projects-4bf09c68`, so no live URL is claimed. `.github/workflows/ci.yml` still needs the web-UI upload (the GitHub App cannot write workflow files via the API).
- Remaining before submission (21 Dec 2026 23:59 IST): Vercel team-access grant + deploy + live lead test, Supabase/Resend production keys, at least three real customer conversations (guide ready, none fabricated), demo video, final pricing re-verification against official pages, RETRO completion, then the submission form + email. Build-log entries so far: 3 of the required minimum 5 — Days 4 and 5 will be logged on 18 and 19 Dec as deployment/conversation work lands.

## Day 4 — 18 Dec 2026
- Full local gate re-run overnight: `npm test` 12/12 pass, `npm run lint` clean, `npm run typecheck` clean, `npm run build` succeeds (/, /api/audits, /api/leads, /audit/[id]). No code changes needed.
- Blockers unchanged and honest: Vercel connection still lacks team scope `shrutis-projects-4bf09c68`, so no live URL is claimed; `.github/workflows/ci.yml` still needs web-UI upload; Supabase/Resend production keys not yet provided; zero customer conversations conducted so far (guide ready, none fabricated).
- Remaining before 21 Dec 2026 23:59 IST: deploy + live lead test, at least three real customer conversations, demo video, final pricing re-verification against official pages, RETRO completion, submission form + email. Build-log entries: 4 of minimum 5.

## Day 5 — 19 Dec 2026
- Full local gate re-run at the 19:00 IST assignments checkpoint: `npm test` 12/12 pass, `npm run lint` clean, `npm run typecheck` clean. No code changes were needed.
- Assignments audit completed: product, docs and tests are submission-ready locally; the remaining gaps are deployment (Vercel team-scope grant still pending, so no live URL is claimed), production Supabase/Resend keys, at least three real customer conversations (guide ready, none conducted yet, none fabricated), demo video, final pricing re-verification, RETRO completion, and the submission form + email.
- The original assignment text is being re-read to confirm submission requirements and any AI-assistance disclosure rule before anything is submitted; PROMPTS.md already records prompt usage for disclosure.
- Build-log entries: 5 of the required minimum 5. Deadline remains 21 Dec 2026 23:59 IST.

### Day 5 pivot note — 19 Dec 2026 (evening)
- The brief re-read flagged above found the problem: the original Credex PDF's only project is an **LLM API cost optimizer for fictional Meterline** — not the AI-subscription audit built on Days 1–5. That misread is recorded here rather than edited away; the entries above stand as written.
- Pivoted in place the same evening, reusing the Next.js scaffold, lead capture, shareable-report machinery and storage adapter. New: 17-model catalogue across 6 providers with prices verified on official pages (PRICING_SOURCES.md), deterministic lever engine (downgrade → routing → caching → batch → Meterline 20%, no double-counting), plain-English intake (LLM endpoint behind an env key with schema validation, rate limit and daily spend cap; deterministic local parser fallback that labels itself), top-3 options per line, lever chart, honest-low verdict, dynamic OG image, role + spend-band lead fields. Old audit engine/pricing/tests removed; new suite is 14 tests (see TESTS.md).
- Submission is one Google Form only (no email) with exact required filenames; PROMPTS.md holds the full in-product prompt/schema, RETRO.md Q4 discloses AI use including this misread.
- Still blocked/pending, unchanged: Vercel deployment (team-scope grant), production Supabase/Resend keys, customer conversations (zero conducted), screenshots/demo video, `.github/workflows/ci.yml` web-UI upload, form submission. No live URL, conversation, metric or hour is claimed that did not happen.
