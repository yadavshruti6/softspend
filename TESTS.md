# Tests

## Run
```bash
npm test           # Vitest unit tests
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run build      # production build (also type-checks routes)
```
CI (`.github/workflows/ci.yml`) runs all four on push/PR to `main`.

## What's covered (`src/lib/audit.test.ts`, 12 tests)
- **Pricing catalogue:** all eight required tools present, each with an official pricing URL.
- **Seat reduction:** 10 seats paid for a team of 6 on ChatGPT Business → $100/mo saving, high confidence.
- **Credits/overage:** paying $90 for a $30-list plan → overage verdict, $60/mo.
- **Team plan for one:** solo Claude Team seat → individual Pro.
- **Same-allowance downgrade:** v0 Business (3 seats) → Plus, $210/mo, because included credits are identical.
- **Annual billing:** Claude Pro monthly → annual equivalent, $3/mo.
- **Right plan:** Copilot Pro at list price → $0 savings, honestly reported.
- **Edge inputs:** free plan at $0 spend; savings never exceed current spend (ChatGPT Pro $500 case); unknown tool/plan, negative spend, zero seats and fractional team size are rejected; empty audit throws.
- **Aggregation:** totals, annualisation, and duplicate-general-assistant notes without double-counting savings.

## Manual verification (15 Dec 2026, Day 1)
Against a local production build (`npm run build && npm run start`):
- `GET /` → 200, landing + form render.
- `POST /api/audits` with Cursor Teams + Claude Pro → unique ID, per-tool verdicts, totals.
- `GET /audit/<id>` → 200, shareable report renders with savings.
- `POST /api/leads` with a valid email → stored, `emailStatus: "skipped-no-key"` (no Resend key in dev — reported honestly).
- `POST /api/leads` with the honeypot field filled → silently accepted, not stored as a real lead.

## Not yet covered (planned)
- API-route tests (rate-limit behaviour, malformed JSON) — engine logic is covered; route wiring is thin.
- End-to-end browser test of the form → results → lead flow.
- OG-card rendering check on the deployed URL once live.
