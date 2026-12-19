# Metrics

No usage data exists yet (19 Dec 2026, not yet deployed). This file defines what will be measured and how, so numbers reported later are comparable. Nothing here is a result.

## North-star
**Completed optimisations per week that find >$1,000/month of savings** — that is the segment Meterline can actually sell to. Raw completions are a vanity metric if every bill is already lean.

## Funnel metrics
| Stage | Metric | Definition | Why it matters |
|---|---|---|---|
| Visit | Landing → intake/form start rate | % of sessions that type a description or edit a line | Is the hero promise clear? |
| Intake | Extraction acceptance rate | % of extracted lines calculated without editing inferred fields | Intake quality; low acceptance = parser/prompt work needed |
| Optimisation | Completion rate | Calculations ÷ starts | Form friction |
| Value | Median savings found ($ and %) | Per completed optimisation | Is the product finding real money? |
| Value | % honest-low verdicts | Share with <$50/mo savings | Honesty check — if this is ~0%, the engine is manufacturing savings |
| Value | Lever mix | Median $ per lever | Which levers actually matter (downgrade vs caching vs batch) |
| Lead | Report-email conversion by verdict | Leads ÷ completions, split meterline/standard/honest-low | Does the >$1,000 pitch convert? |
| Lead | Spend-band distribution | Share of leads per monthly-spend band | Pipeline quality |
| Share | Share-link opens | GET /audit/<id> from a different session; OG-card click-through | Viral loop strength |
| Retention | Repeat optimisations | Same email re-running in 30 days (e.g. after a price change) | Price-alert/nurture signal |

## Quality metrics
- **Pricing freshness:** days since PRICING_SOURCES.md was last re-verified against official pages (last: 19 Dec 2026). Target: monthly, and within 48h of a known provider price change. Known scheduled change: Gemini 3.8 Flash doubles 1 Jan 2027.
- **Catalogue coverage:** providers/models priced; share of user-entered workloads whose current model is in the catalogue.
- **Intake accuracy:** on a labelled eval set, field-level exact-match rate and inferred-field precision/recall (once an LLM key exists; local parser measured the same way).
- **Estimate honesty:** where users report actual post-migration bills, estimated vs actual optimised cost. Target: within ±20% median.

## Guardrails
- Never report aggregate "savings found" without the honest-low share next to it.
- Never count a lead as a customer; conversion to Meterline traffic is a separate, later metric.
- Pricing or tier changes must land with a PRICING_SOURCES.md / MODEL_TIERS.md update and a date, or the freshness metric is meaningless.
