# Go-To-Market

*Meterline is the fictional company in the Credex brief; this is the go-to-market plan for SoftSpend as Meterline's free front door. No users, revenue or traction exist yet — everything below is a hypothesis to validate, starting with the customer conversations in CUSTOMER_CONVERSATIONS.md (none conducted yet).*

## Who it's for
Startups and scale-ups (roughly 10–500 people) with a real LLM API bill — support chat, classification pipelines, RAG features, coding assistants, agents — where one engineer picked a flagship model early and nobody has revisited the choice since. The economic buyer is a founder, CTO or engineering lead who sees a four- or five-figure monthly API line item and suspects, correctly, that much of it is waste: flagship models doing classification, no prompt caching on a repeated system prompt, real-time pricing for overnight jobs.

## Wedge
A free, ungated, 60-second optimizer. Paste a plain-English description of your workload; get current vs optimised spend with every lever priced separately and traced to official provider pricing. The shareable `/audit/<id>` report (with a savings-figure OG card) is the viral artifact: an engineer forwards it to whoever owns the budget. No email gate on results — gating a savings claim before proving it kills trust and shareability. Email is exchanged only for the full report / price-drop alerts, qualified by role and monthly spend band.

The honesty rules are the positioning: levers with no published provider rate count as $0 with the reason shown; under $50/month of savings the tool says "you're already lean" and offers price-drop alerts instead of inventing savings. In a market full of "save 90% on AI costs" claims, a tool that visibly refuses to manufacture savings is the differentiator.

## From free tool to Meterline revenue
- **>$1,000/month savings found** → prominent Meterline pitch in the report: routing, caching and batching applied automatically, plus 20% committed-capacity pricing. This segment is the sales pipeline.
- **$50–$1,000/month** → full report by email; nurture with price-change alerts (model prices move monthly — every price cut is a reason to re-run and a reason to talk).
- **<$50/month** → price-drop alert signup; cheap to serve, and today's small bill is next year's large one.

## Channels (in order)
1. **Build in public with the pricing dataset** — the catalogue is content: "Gemini 3.8 Flash doubles on 1 Jan", "Haiku 5.5 vs Luna for classification, priced", "your system prompt is 60% of your input bill". Each post ends at the optimizer. Pricing changes are a recurring news hook.
2. **Founder/engineering communities** — Indie Hackers, r/startups, Hacker News (Show HN with a real worked example), YC alumni and local startup groups: post a genuine teardown, not an ad.
3. **SEO long-tail** — "[model] pricing", "[model A] vs [model B] cost", "LLM cost calculator" pages generated from the same verified catalogue, each ending in the workload form. The data is already structured for this.
4. **Partnerships** — fractional CTOs, AI consultancies and cloud-cost (FinOps) advisors who can run SoftSpend as a lead magnet for their own audits.
5. **Product Hunt / launch directories** — one launch spike once deployment, report email and share cards are polished.

## First 30 days (hypotheses to validate, not results)
- 3–5 customer conversations (guide ready; zero done as of 19 Dec 2026) to validate who owns the LLM bill and what would make them switch traffic to Meterline.
- Deploy, wire Supabase/Resend, verify the lead path end-to-end.
- Publish the first pricing-change post; measure report shares per completed optimisation.
- Success bar for the wedge: completed optimisations that get shared, and leads in the >$2,000/month spend band — not raw traffic.
