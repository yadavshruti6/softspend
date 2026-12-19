# Tests

## Run
```bash
npm test           # Vitest unit tests (14 tests)
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
npm run build      # production build (also type-checks routes)
```
CI (`.github/workflows/ci.yml`) runs all four on push/PR to `main`. Note: the workflow file exists in this repo but still needs uploading to GitHub via the web UI — the GitHub App used for pushes cannot write workflow files via the API.

## What's covered

### Cost engine (`src/lib/engine.test.ts`, 10 tests)
- **Catalogue:** ≥6 providers; flagship/mid/small for OpenAI, Anthropic, Google, Mistral; open-weight models present.
- **Current cost arithmetic:** 1M requests × (2,000 in @ $4/M + 500 out @ $20/M) = $18,000/mo exactly.
- **Downgrade:** classification/good-enough on Claude Opus 5.5 recommends the cheapest capability-≥1 model with a top-3 options list.
- **Frontier guardrails:** frontier code generation keeps a capability-3 model and routing is exactly $0.
- **No double-counting (the core proof):** across four diverse lines (different providers, tasks, qualities, cache/batch shares), per-line lever savings sum to total savings within rounding, every lever is ≥ $0, optimised ≤ current, and annual = monthly × 12.
- **$0 caching with reason:** a model with no published cache rate (Ministral 3 3B) yields exactly $0 caching savings and an explanatory note.
- **Batch only on delayable share:** 0% delayable → $0 batch savings; 100% delayable → batch saving ≤ 50% of pre-batch cost.
- **Meterline math:** Meterline lever is exactly 20% of the post-lever cost.
- **Verdicts:** >$1,000/mo savings → `meterline`; <$50/mo → `honest-low`.
- **Validation:** unknown model, share >100%, zero requests rejected; valid line passes.

### Intake (`src/lib/intake.test.ts`, 4 tests)
- **Schema validation accepts** a well-formed LLM-style payload.
- **Schema validation rejects** hallucinated model ids, bad task enums, out-of-range shares, string-typed numbers, empty line lists and non-objects.
- **Local parser extraction:** model, monthly volume, token averages, task and repeated-prefix share extracted from prose; unstated quality flagged as inferred; result labelled `local-parser` with a "without AI" message.
- **Local parser conversion/defaults:** daily volume ×30; unstated token averages defaulted *and* flagged inferred.

## History
The pre-pivot subscription-audit engine had 12 tests (`src/lib/audit.test.ts`). They were replaced — not kept — because the product they tested no longer exists; the new suite covers the same risk areas (manufactured savings, double-counting, dishonest defaults) for the LLM cost engine, plus intake validation which the old product didn't have. 14 tests now vs 12 before.

## Manual verification (19 Dec 2026, production build)
- `GET /` → 200; landing, intake box, workload form render.
- `POST /api/intake` (no LLM key) → local-parser lines with inferred fields + honest message.
- `POST /api/audits` with the two default lines → current $25,000/mo, optimised $573.60/mo, savings $24,426.40/mo ($293,116.80/yr), verdict `meterline`, lever split downgrade $23,870 / routing $160 / caching $81 / batch $172 / Meterline $143.40 (sums to total).
- `GET /audit/<id>` → report renders with Twitter card meta; unknown id → 404.
- `POST /api/leads` → stored with role + spend band, `emailStatus: skipped-no-key` (no Resend key locally); honeypot submission silently accepted-and-dropped.
- OG image route verified after fixing a Satori multi-child error (see PROMPTS.md / BUILD_LOG.md).

## Not covered yet
Browser end-to-end tests, LLM-path intake (no API key exists to test against — see PROMPTS.md), Supabase/Resend live paths (no production keys yet), load/abuse testing of rate limits.
