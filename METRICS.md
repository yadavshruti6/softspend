# Metrics

No usage data exists yet (Day 1, not yet deployed). This file defines what will be measured and how, so numbers reported later are comparable. Nothing here is a result.

## North-star
**Audits completed per week** — a completed audit is the moment value is delivered and the shareable report exists.

## Funnel metrics
| Stage | Metric | Definition | Why it matters |
|---|---|---|---|
| Visit | Landing → form start rate | % of sessions that edit/add a tool row | Is the hero promise clear? |
| Audit | Completion rate | Audits submitted ÷ form starts | Form friction |
| Value | Median savings found | Median total monthly savings per audit | Is the product finding real money? |
| Value | % "right plan" verdicts | Share of tools with $0 savings | Honesty check — if this is ~0%, the engine is manufacturing savings |
| Lead | Report-email conversion | Leads ÷ completed audits | Lead-gen effectiveness of the ungated model |
| Share | Share-link opens | GET /audit/<id> from a different session | Viral loop strength |
| Retention | Repeat audits | Same email auditing again in 30 days | Monitoring upsell signal |

## Quality metrics
- **Pricing freshness:** days since PRICING_DATA.md was last re-verified against official pages. Target: re-check monthly, and within 48h of a known vendor plan change.
- **Verdict disputes:** replies saying a verdict was wrong, categorised by rule. Any rule with repeated disputes gets tightened or removed.
- **Email deliverability:** confirmation-email sent/failed rate from the leads table (`email_status`).

## Instrumentation plan
- Server-side counts from the `audits` and `leads` tables (already stored) — no third-party analytics needed for the funnel above.
- Privacy-respecting page analytics (e.g. Vercel Analytics) for visit → form-start, added at deploy time.
- Weekly review against this file; assumptions in UNIT_ECONOMICS.md get replaced with measured rates as they arrive.
