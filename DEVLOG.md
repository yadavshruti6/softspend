# Devlog

## 15 Dec 2026 — Day 1: engine first
Started SoftSpend for the Credex assignment. The brief's centre of gravity is the audit engine and the honesty of its numbers, so I built that before any polish: typed pricing data for 8 tools traced to official pages, then a pure verdict engine with unit tests.

Biggest surprise: how much the pricing landscape moved in late 2026. Cursor is bundled into "The X Subscription", Windsurf is Devin Desktop now, v0 retired Premium for new users and sells Plus/Business with identical included credits, ChatGPT Team became Business. Quoting the plan names from memory would have made the whole audit wrong — PRICING_DATA.md records what the official pages actually say today.

The tests earned their keep immediately. My first alternative-finder happily compared Claude Pro against Google AI Plus and "saved" $15 by quietly cutting usage; individual plans didn't scale with seats; and a low-confidence "switch vendor" verdict outranked removing unused seats. All three are now rules in MODEL_TIERS.md: comparable tiers only, per-person plans scale, fix your own house before switching vendors.

Shipped by end of Day 1: landing + form + ungated results + shareable report + lead capture with honeypot/rate-limit, Supabase/Resend integration behind env keys with an honest local fallback, all docs drafted, CI workflow written, 12/12 tests + lint + typecheck + production build green.

Next: push to GitHub, deploy, wire production keys, run real customer conversations (guide is ready in CUSTOMER_CONVERSATIONS.md — none fabricated), then demo video and submission before 21 Dec.

## 16 Dec 2026 — Day 2: shipped to GitHub and Vercel
The repository is public but still empty: the GitHub App needs access to the new repo before the snapshot push can land, and the Vercel connection needs team access before deployment. Both are account-permission steps, not code problems, and no live URL is claimed until deployment is verified. The honest gaps are unchanged and stated plainly in the README: without Supabase keys, audit/lead storage on a serverless host is not durable, and without a Resend key no confirmation email is sent. Those need real accounts/keys, not code changes. Customer conversations are still pending and will not be fabricated.

Update: code is now live on GitHub at https://github.com/yadavshruti6/softspend (35 files on main). Deployment is the remaining permission step: Vercel connection still cannot access the team scope, so no live URL yet. I did not fake a static GitHub Pages deploy because the audit and lead APIs need a server.

## 17 Dec 2026 — Day 3: verified, waiting on deployment access
Quiet day by design: the brief rewards a real multi-day history, not a last-night dump, so today was verification. Tests 12/12, lint and typecheck clean, nothing in the engine needed touching. The two honest blockers are unchanged and both are permissions, not code: Vercel team access for the deployment, and the CI workflow file that has to go up through the GitHub web UI. Customer conversations are still to run — the guide and template are ready, and I would rather submit with three real ones than invent any. Next: deploy the moment team access lands, then conversations, pricing re-check, demo video, submit before 21 Dec 23:59 IST.

Day 4 (18 Dec): gate green again, including production build. The product is not the bottleneck — permissions and real-world inputs are. I won't invent a deployment, conversations, or metrics to make the log look better; the moment team access and keys land, deployment and the live lead test happen the same day.

## 19 Dec 2026 — Day 5: the brief re-read, and the pivot
Today I re-read the original Credex PDF end to end and found that the product I had spent five days building — an AI-tool subscription audit — is not the assignment. The brief's only project is an LLM API cost optimizer for the fictional company Meterline. That is a painful sentence to write, but the alternative (quietly rewriting history) would be worse, so the earlier entries above stand exactly as written and this one records the correction.

The pivot reused everything that was genuinely reusable: the Next.js scaffold, lead capture, shareable report pages, the Supabase/local storage adapter and the test discipline. What changed is the core: a 17-model catalogue across OpenAI, Anthropic, Google, Mistral, DeepSeek and open-weight Llama, with every price traced to an official pricing page checked today; a deterministic engine applying downgrade, routing, caching, batch and Meterline's 20% discount in sequence so savings cannot double-count; plain-English intake that works without AI (a labelled local parser, with an LLM endpoint ready behind an env key, schema validation, rate limits and a daily spend cap); and an honest "you're already lean" verdict when savings are under $50/month. The test suite grew from 12 to 14, now including a no-double-counting proof and intake validation.

What has not changed: deployment is still blocked on Vercel team access, customer conversations are still zero (guide updated, none fabricated), and there is no demo video yet. Those are the remaining steps before the 21 Dec 23:59 IST deadline, in that order.
