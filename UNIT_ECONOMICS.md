# Unit Economics

All figures below are **labelled assumptions for planning**, not measured results. SoftSpend has no revenue or users yet; inventing either would be fabrication.

## Cost to serve (free audit)
| Item | Assumption | Cost |
|---|---|---:|
| Hosting (Vercel) | Hobby/free tier at launch volume; Pro $20/mo when needed | ~$0–20/mo fixed |
| Database (Supabase) | Free tier (500 MB) holds ~100k+ audit/lead rows of JSON | ~$0/mo initially |
| Email (Resend) | Free tier 3,000 emails/mo; then ~$0.40–0.90 per 1,000 | ~$0.001/report |
| Compute per audit | Pure function + one DB write; no LLM call in the audit path | negligible |

Marginal cost per free audit ≈ **$0.001–0.01**. The audit is deliberately LLM-free: deterministic rules over verified pricing data are cheaper, faster and more defensible than a model call per audit.

## Revenue model (proposed)
- **Free:** unlimited audits, shareable reports, emailed full report.
- **Monitoring — $19/workspace/month (assumption):** price-change alerts for tracked tools, monthly seat-drift re-audit, renewal reminders, Slack/email digest.
- **Team — $49/workspace/month (assumption):** multiple workspaces/entities, CSV/invoice import, consultant/client sharing.

Pricing anchor: one unused $25 seat found per month pays for Monitoring. The audit's own savings figure is the sales pitch.

## Illustrative funnel math (assumptions, to be replaced by METRICS.md data)
- 1,000 audits/month → 25% leave an email for the full report → 250 leads.
- 4% of leads convert to Monitoring → 10 customers × $19 = **$190 MRR** per 1,000 monthly audits.
- At 10,000 audits/month with the same rates → ~$1,900 MRR, against ~$20–50/mo infrastructure.
- Break-even on infrastructure alone: ~2–3 Monitoring customers.

## Risks to the model
- Vendors changing plan structures faster than the dataset is re-verified (mitigation: dated pricing snapshot + re-check cadence; staleness is shown, not hidden).
- Savings claims that don't survive contact with a real invoice (mitigation: confidence labels, comparable-tier rule, no double-counting).
- Free-tool clones (mitigation: the verified, dated pricing dataset and monitoring alerts are the moat, not the form).
