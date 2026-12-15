# Retrospective

*Interim version written Day 1 (15 Dec 2026); will be completed after deployment, customer conversations and submission.*

## What went well so far
- **Engine-first order.** Building the pure, tested verdict engine before UI meant the product's core claim (defensible savings) was verified before any pixels. The test suite caught three savings-inflating bugs on Day 1 that a demo would never have shown.
- **Pricing research before code.** Discovering the late-2026 plan renames (Cursor/X Subscription, Windsurf/Devin Desktop, v0 Premium sunset, ChatGPT Business) before encoding data avoided building on stale plan names.
- **Honest fallbacks.** Supabase/Resend integration is real code behind env keys, with the dev fallback explicitly labelled non-durable instead of silently pretending production behaviour.

## What was harder than expected
- **Comparable-tier logic.** "Cheaper alternative" is easy to say and easy to fake. Defining tiers, billing models and same-allowance pairs (MODEL_TIERS.md) took more design than the rest of the engine combined.
- **Credit-based pricing.** v0, Lovable, Copilot and Windsurf Teams don't sell simple seats; modelling them as list-price comparisons with overage flags is defensible but coarse.

## What I'd do differently / next
- Re-verify every price directly on the official page in a browser before submission day, and date-stamp any change in PRICING_DATA.md.
- Add API-route and end-to-end tests once deployed.
- Talk to customers earlier — the interview guide exists, but findings (not the guide) are what should shape the monitoring upsell.

## Final section — to complete before 21 Dec 2026
- Deployment outcome, customer-conversation findings, demo-video notes, and what the finished product still lacks.
