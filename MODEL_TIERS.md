# Model / Plan Tiers — how SoftSpend compares plans

Vendors don't sell comparable units: some sell seats, some sell credits, some sell usage multipliers. SoftSpend therefore maps every plan to a **relative usage tier within its vendor** and only compares like-for-like.

## Tier scale
| Tier | Meaning | Examples (15 Dec 2026) |
|---|---|---|
| 0 | Free | Every vendor's free plan |
| 1 | Entry paid | Cursor Plus $8, Copilot Pro $10, ChatGPT Go $8, Google AI Plus $4.99 |
| 2 | Standard paid (the default most teams should be on) | Cursor Premium/Teams Premium $30, ChatGPT Plus $20 / Business Standard $25, Claude Pro $20 / Team Standard $25, Google AI Pro $19.99, Windsurf Pro $20, v0 Plus $30, Lovable Pro 100cr $25 |
| 3 | Heavy usage | Cursor Super $100, Copilot Max $100, ChatGPT Pro $100, Claude Max $100, Google AI Ultra 5x $99.99, v0 Business $100, Lovable Pro 200cr $50 |
| 4 | Top individual tier | Cursor Ultra $200, ChatGPT Pro $200, Claude Ultra $200, Google AI Ultra 20x $199.99, Windsurf Max $200 |
| 5 | Extreme | ChatGPT Pro $500 |

## Comparison rules (enforced in `src/lib/audit.ts`)
1. **Same category only** — coding editors (Cursor, Copilot, Windsurf) vs coding editors; general assistants (ChatGPT, Claude, Gemini) vs general assistants; app builders (v0, Lovable) vs app builders. A coding team is never told to replace Cursor with a chat subscription.
2. **Alternative tier ≥ current tier.** Comparing Claude Max ($100) to Google AI Plus ($4.99) would manufacture a $95 "saving" that is really a usage cut. Alternatives must match or exceed the current usage tier.
3. **Billing model respected.** Per-seat and individual plans scale with people; flat workspace plans (Windsurf Teams $80, Lovable credit tiers) do not. A team buying seats is never recommended a personal plan for the whole team.
4. **Same-allowance downgrades are data, not inference.** Where the vendor itself publishes identical included usage at two prices (v0 Business vs Plus — same $30 credits; Lovable Business vs Pro — same credit tier), the pair is recorded in pricing data (`sameAllowanceDowngradeTo`) with the governance/privacy caveat in the reasoning.
5. **Legacy plans are recognised, never recommended.** Cursor Pro/Pro+ and v0 Premium can be audited (existing subscribers still pay for them) but are excluded from recommendations because new users can't buy them.

## What tiers deliberately don't claim
Tier equality is a pricing/usage approximation, not a model-quality claim. SoftSpend never asserts that two vendors' models are equally good — alternative verdicts are low confidence and explicitly say to validate feature fit.
