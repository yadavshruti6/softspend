# Unit Economics

All figures are **labelled assumptions for planning**, not measured results. SoftSpend/Meterline has no users or revenue yet; inventing either would be fabrication. The only hard numbers are provider list prices (PRICING_SOURCES.md) and the brief's Meterline offer (20% committed-capacity discount).

## Cost to serve (free optimizer)
| Item | Assumption | Cost |
|---|---|---:|
| Hosting (Vercel) | Free/hobby tier at launch volume; Pro when needed | ~$0–20/mo fixed |
| Database (Supabase) | Free tier holds ~100k+ report/lead JSON rows | ~$0/mo initially |
| Email (Resend) | Free tier 3,000/mo, then ~$0.40–0.90 per 1,000 | ~$0.001/report |
| Cost engine | Pure function + one DB write; no LLM call | negligible |
| Plain-English intake (optional LLM) | Small model, ~1.2k output tokens max, hard-capped | ≤ $1/day total by design (`INTAKE_DAILY_BUDGET_USD`) |

Marginal cost per completed optimisation ≈ **$0.001–0.01**. The money math is deliberately LLM-free: deterministic rules over verified pricing are cheaper, faster and more defensible than a model call per report.

## How Meterline makes money (model, not results)
Meterline sells committed LLM capacity at 20% below the optimised list cost and keeps a margin between what customers pay and what capacity costs Meterline. The free optimizer is the acquisition channel; its job is to find workloads where the absolute saving justifies switching traffic.

Illustrative arithmetic per converted customer (assumptions, not data):
- Customer optimised list cost: $5,000/mo → pays Meterline $4,000/mo (20% discount shown in every report).
- If Meterline's blended capacity cost is 70% of list ($3,500), gross margin is $500/mo per such customer before support/infra.
- Break-even on the free tool: at ~$0.01 marginal cost per optimisation and, say, 10,000 optimisations/month (~$100 + fixed hosting), **one** converted $5,000/mo customer covers the tool's running costs many times over. The binding constraint is conversion (trust, migration effort), not serving cost.

Sensitivity: the model only works if (a) committed-capacity procurement really beats list by more than the 20% passed through, and (b) reports convert — which is why the report shows savings *with and without* the Meterline lever separately: the downgrade/routing/caching/batch savings are real even if the customer never buys Meterline, and that honesty is what makes the Meterline pitch credible.

## Lead value segmentation (built into the form)
Role + monthly spend band qualify every lead: >$10,000/mo spend with >$1,000/mo found savings is a sales conversation; under $500/mo is a price-drop-alert nurture contact. No lead is worthless, but they are not worth the same follow-up.

## What would change these numbers
Real conversion rates, real capacity procurement costs, churn, and support load — none of which exist yet. First update to this file should replace the illustrative customer with actuals from customer conversations and, later, paying usage.
