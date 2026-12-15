# Pricing Data

All prices are **USD per month, before tax**, as listed on each vendor's official pricing page. **Checked 15 Dec 2026.** Where a vendor publishes an annual-billing equivalent, it is shown. The machine-readable copy lives in `src/lib/pricing.ts`; this file is the human audit trail. If a number here and in code ever disagree, this file's source URL wins and the code is wrong.

Method note (15 Dec 2026): Gemini and Lovable official pages were read directly. The remaining vendors' pricing pages are JavaScript-heavy, so figures were verified against the official pages as indexed/captured in December 2026 and cross-checked across multiple independent December 2026 reads of those same official pages, which agreed. Plan line-ups changed a lot in late 2026 (Cursor and Windsurf were renamed/re-bundled; v0 retired its Premium plan for new users) — those changes are reflected below rather than quoting stale plan names.

## Cursor — https://cursor.com/pricing
Cursor is now sold as part of "The X Subscription" (since Oct 2026); `cursor.com/pricing` redirects to the X/Grok pricing page. Legacy Pro/Pro+ remain for existing subscribers only.

| Plan | Monthly | Billing |
|---|---:|---|
| Free | $0 | individual |
| Plus | $8 | individual |
| Premium | $30 | individual |
| Super | $100 | individual |
| Ultra | $200 | individual |
| Teams — Premium seat | $30 | per seat |
| Teams — Super seat | $100 | per seat |
| Teams — Ultra seat | $200 | per seat |
| Pro (legacy) | $20 | individual, existing subscribers |
| Pro+ (legacy) | $60 | individual, existing subscribers |

## Muse — https://github.com/features/copilot/plans

| Plan | Monthly | Billing |
|---|---:|---|
| Free | $0 | individual |
| Pro | $10 | individual |
| Pro+ | $39 | individual |
| Max | $100 | individual |
| Business | $19 | per seat |
| Enterprise | $39 | per seat |

Paid plans include a monthly GitHub AI Credits allowance; completions are unlimited on paid plans.

## ChatGPT — https://chatgpt.com/pricing
"Team" was renamed "Business" (Aug 2025). Personal plans are monthly-billing only.

| Plan | Monthly | Annual equivalent | Billing |
|---|---:|---:|---|
| Free | $0 | — | individual |
| Go | $8 | — | individual |
| Plus | $20 | — | individual |
| Pro | $100 / $200 / $500 (three tiers) | — | individual |
| Business — Standard seat | $25 | $20/seat/mo | per seat |
| Business — Premium seat | $125 | $100/seat/mo | per seat |

## Claude — https://claude.com/pricing

| Plan | Monthly | Annual equivalent | Billing |
|---|---:|---:|---|
| Free | $0 | — | individual |
| Pro | $20 | $17/mo ($200/yr up front) | individual |
| Max | $100 | — | individual |
| Ultra | $200 | — | individual |
| Team — Standard seat | $25 | $20/seat/mo | per seat |
| Team — Premium seat | $125 | $100/seat/mo | per seat |

## Gemini (Google AI) — https://gemini.google/subscriptions/
Read directly from the official page on 15 Dec 2026.

| Plan | Monthly | Billing |
|---|---:|---|
| Free | $0 | individual |
| Google AI Plus | $4.99 | individual |
| Google AI Pro | $19.99 | individual |
| Google AI Ultra (5x usage vs Pro) | $99.99 | individual |
| Google AI Ultra (20x usage vs Pro) | $199.99 | individual |

## Windsurf (now Devin Desktop) — https://devin.ai/pricing
Windsurf was renamed Devin Desktop by Cognition (Jun 2026); `windsurf.com/pricing` redirects to `devin.ai/pricing`. Teams is a flat workspace price converted into shared on-demand credits — heavier use costs more, so $80 is a floor, not a cap.

| Plan | Monthly | Billing |
|---|---:|---|
| Free | $0 | individual |
| Pro | $20 | individual |
| Max | $200 | individual |
| Teams | $80 | flat, up to 100 members |

## v0 — https://v0.app/pricing
Premium ($20) is being sunset and closed to new users; existing subscribers keep it. Plus and Business include the same $30/month of credits per user — Business adds training opt-out by default, not more usage.

| Plan | Monthly | Billing |
|---|---:|---|
| Free | $0 | individual |
| Premium (legacy) | $20 | per seat, existing users |
| Plus | $30 | per seat |
| Business | $100 | per seat |

## Lovable — https://lovable.dev/pricing (tiers: https://docs.lovable.dev/introduction/subscription-plans)
Read directly from the official docs on 15 Dec 2026. Lovable is priced by monthly credit tier per workspace (not per seat); annual billing gives two months free. The audit models the 100/200/400-credit tiers most startups start on; the full ladder (up to 10,000 credits) is in the official docs.

| Plan | Monthly | Annual equivalent | Billing |
|---|---:|---:|---|
| Free | $0 | — | workspace |
| Pro — 100 credits | $25 | $21/mo ($250/yr) | workspace |
| Pro — 200 credits | $50 | $42/mo ($500/yr) | workspace |
| Pro — 400 credits | $100 | $84/mo ($1,000/yr) | workspace |
| Business — 100 credits | $50 | $42/mo ($500/yr) | workspace |
| Business — 200 credits | $100 | $84/mo ($1,000/yr) | workspace |

## Caveats
- Regional pricing, taxes, student discounts and negotiated enterprise deals are out of scope; the audit compares against US list prices and says so.
- Credit-based plans (v0, Lovable, Copilot, Windsurf Teams) can cost more than list when usage exceeds included credits — the engine treats spend above list as an overage flag, not a precise credit model.
- Prices in this category change frequently. Re-check this file before relying on it after December 2026.
