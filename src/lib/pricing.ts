/**
 * Pricing snapshot checked 15 Dec 2026 against official vendor pricing pages.
 * Every number here is traced in PRICING_DATA.md. USD, before tax.
 * `billing`: "per-seat" multiplies by seats, "flat" is one workspace price,
 * "individual" is a single-person plan (seats should normally be 1).
 */
export type UseCase = "coding" | "writing" | "data" | "research" | "mixed";
export type Category = "coding" | "general" | "builder";
export type Billing = "per-seat" | "flat" | "individual";

export interface Plan {
  id: string;
  name: string;
  /** Monthly list price in USD (per seat when billing is per-seat). */
  monthlyUsd: number;
  /** Effective monthly price on annual billing, when the vendor publishes one. */
  annualMonthlyUsd?: number;
  billing: Billing;
  /** Relative usage tier within the vendor (1 = entry paid tier). */
  tier: number;
  teamPlan?: boolean;
  legacy?: boolean;
  note?: string;
  /** Plan id with the same included usage allowance at a lower price (from vendor pricing notes). */
  sameAllowanceDowngradeTo?: string;
}

export interface Tool {
  id: string;
  name: string;
  vendor: string;
  category: Category;
  useCases: UseCase[];
  pricingUrl: string;
  plans: Plan[];
}

export const PRICING_CHECKED = "2026-12-15";

export const TOOLS: Tool[] = [
  {
    id: "cursor",
    name: "Cursor",
    vendor: "Cursor (X Subscription)",
    category: "coding",
    useCases: ["coding", "mixed"],
    pricingUrl: "https://cursor.com/pricing",
    plans: [
      { id: "free", name: "Free", monthlyUsd: 0, billing: "individual", tier: 0 },
      { id: "plus", name: "Plus", monthlyUsd: 8, billing: "individual", tier: 1 },
      { id: "premium", name: "Premium", monthlyUsd: 30, billing: "individual", tier: 2 },
      { id: "super", name: "Super", monthlyUsd: 100, billing: "individual", tier: 3 },
      { id: "ultra", name: "Ultra", monthlyUsd: 200, billing: "individual", tier: 4 },
      { id: "teams-premium", name: "Teams — Premium seat", monthlyUsd: 30, billing: "per-seat", tier: 2, teamPlan: true },
      { id: "teams-super", name: "Teams — Super seat", monthlyUsd: 100, billing: "per-seat", tier: 3, teamPlan: true },
      { id: "teams-ultra", name: "Teams — Ultra seat", monthlyUsd: 200, billing: "per-seat", tier: 4, teamPlan: true },
      { id: "legacy-pro", name: "Pro (legacy, existing subscribers)", monthlyUsd: 20, billing: "individual", tier: 2, legacy: true },
      { id: "legacy-pro-plus", name: "Pro+ (legacy, existing subscribers)", monthlyUsd: 60, billing: "individual", tier: 3, legacy: true },
    ],
  },
  {
    id: "github-copilot",
    name: "Muse",
    vendor: "GitHub",
    category: "coding",
    useCases: ["coding", "mixed"],
    pricingUrl: "https://github.com/features/copilot/plans",
    plans: [
      { id: "free", name: "Free", monthlyUsd: 0, billing: "individual", tier: 0 },
      { id: "pro", name: "Pro", monthlyUsd: 10, billing: "individual", tier: 1 },
      { id: "pro-plus", name: "Pro+", monthlyUsd: 39, billing: "individual", tier: 2 },
      { id: "max", name: "Max", monthlyUsd: 100, billing: "individual", tier: 3 },
      { id: "business", name: "Business", monthlyUsd: 19, billing: "per-seat", tier: 2, teamPlan: true },
      { id: "enterprise", name: "Enterprise", monthlyUsd: 39, billing: "per-seat", tier: 3, teamPlan: true },
    ],
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    vendor: "OpenAI",
    category: "general",
    useCases: ["coding", "writing", "data", "research", "mixed"],
    pricingUrl: "https://chatgpt.com/pricing",
    plans: [
      { id: "free", name: "Free", monthlyUsd: 0, billing: "individual", tier: 0 },
      { id: "go", name: "Go", monthlyUsd: 8, billing: "individual", tier: 1 },
      { id: "plus", name: "Plus", monthlyUsd: 20, billing: "individual", tier: 2 },
      { id: "pro-100", name: "Pro ($100 tier)", monthlyUsd: 100, billing: "individual", tier: 3 },
      { id: "pro-200", name: "Pro ($200 tier)", monthlyUsd: 200, billing: "individual", tier: 4 },
      { id: "pro-500", name: "Pro ($500 tier)", monthlyUsd: 500, billing: "individual", tier: 5 },
      { id: "business-standard", name: "Business — Standard seat", monthlyUsd: 25, annualMonthlyUsd: 20, billing: "per-seat", tier: 2, teamPlan: true },
      { id: "business-premium", name: "Business — Premium seat", monthlyUsd: 125, annualMonthlyUsd: 100, billing: "per-seat", tier: 4, teamPlan: true },
    ],
  },
  {
    id: "claude",
    name: "Claude",
    vendor: "Anthropic",
    category: "general",
    useCases: ["coding", "writing", "data", "research", "mixed"],
    pricingUrl: "https://claude.com/pricing",
    plans: [
      { id: "free", name: "Free", monthlyUsd: 0, billing: "individual", tier: 0 },
      { id: "pro", name: "Pro", monthlyUsd: 20, annualMonthlyUsd: 17, billing: "individual", tier: 2, note: "Annual: $200/yr billed up front (≈$17/mo as listed by Anthropic)." },
      { id: "max", name: "Max", monthlyUsd: 100, billing: "individual", tier: 3 },
      { id: "ultra", name: "Ultra", monthlyUsd: 200, billing: "individual", tier: 4 },
      { id: "team-standard", name: "Team — Standard seat", monthlyUsd: 25, annualMonthlyUsd: 20, billing: "per-seat", tier: 2, teamPlan: true },
      { id: "team-premium", name: "Team — Premium seat", monthlyUsd: 125, annualMonthlyUsd: 100, billing: "per-seat", tier: 4, teamPlan: true },
    ],
  },
  {
    id: "gemini",
    name: "Gemini (Google AI)",
    vendor: "Google",
    category: "general",
    useCases: ["coding", "writing", "data", "research", "mixed"],
    pricingUrl: "https://gemini.google/subscriptions/",
    plans: [
      { id: "free", name: "Free", monthlyUsd: 0, billing: "individual", tier: 0 },
      { id: "ai-plus", name: "Google AI Plus", monthlyUsd: 4.99, billing: "individual", tier: 1 },
      { id: "ai-pro", name: "Google AI Pro", monthlyUsd: 19.99, billing: "individual", tier: 2 },
      { id: "ai-ultra-5x", name: "Google AI Ultra (5x)", monthlyUsd: 99.99, billing: "individual", tier: 3 },
      { id: "ai-ultra-20x", name: "Google AI Ultra (20x)", monthlyUsd: 199.99, billing: "individual", tier: 4 },
    ],
  },
  {
    id: "windsurf",
    name: "Windsurf (now Devin Desktop)",
    vendor: "Cognition",
    category: "coding",
    useCases: ["coding", "mixed"],
    pricingUrl: "https://devin.ai/pricing",
    plans: [
      { id: "free", name: "Free", monthlyUsd: 0, billing: "individual", tier: 0 },
      { id: "pro", name: "Pro", monthlyUsd: 20, billing: "individual", tier: 2 },
      { id: "max", name: "Max", monthlyUsd: 200, billing: "individual", tier: 4 },
      { id: "teams", name: "Teams (flat, up to 100 members)", monthlyUsd: 80, billing: "flat", tier: 3, teamPlan: true, note: "Flat $80/mo converted to shared on-demand credits; heavier use costs more." },
    ],
  },
  {
    id: "v0",
    name: "v0",
    vendor: "Vercel",
    category: "builder",
    useCases: ["coding", "mixed"],
    pricingUrl: "https://v0.app/pricing",
    plans: [
      { id: "free", name: "Free", monthlyUsd: 0, billing: "individual", tier: 0 },
      { id: "premium-legacy", name: "Premium (legacy, existing users)", monthlyUsd: 20, billing: "per-seat", tier: 1, legacy: true },
      { id: "plus", name: "Plus", monthlyUsd: 30, billing: "per-seat", tier: 2, note: "Includes $30/mo credits per user." },
      { id: "business", name: "Business", monthlyUsd: 100, billing: "per-seat", tier: 3, teamPlan: true, sameAllowanceDowngradeTo: "plus", note: "Same $30/mo credits per user as Plus; adds training opt-out by default." },
    ],
  },
  {
    id: "lovable",
    name: "Lovable",
    vendor: "Lovable",
    category: "builder",
    useCases: ["coding", "mixed"],
    pricingUrl: "https://lovable.dev/pricing",
    plans: [
      { id: "free", name: "Free", monthlyUsd: 0, billing: "flat", tier: 0 },
      { id: "pro-100", name: "Pro — 100 credits", monthlyUsd: 25, annualMonthlyUsd: 21, billing: "flat", tier: 2 },
      { id: "pro-200", name: "Pro — 200 credits", monthlyUsd: 50, annualMonthlyUsd: 42, billing: "flat", tier: 3 },
      { id: "pro-400", name: "Pro — 400 credits", monthlyUsd: 100, annualMonthlyUsd: 84, billing: "flat", tier: 4 },
      { id: "business-100", name: "Business — 100 credits", monthlyUsd: 50, annualMonthlyUsd: 42, billing: "flat", tier: 2, teamPlan: true, sameAllowanceDowngradeTo: "pro-100", note: "Same 100 credits as Pro 100; adds SSO/governance." },
      { id: "business-200", name: "Business — 200 credits", monthlyUsd: 100, annualMonthlyUsd: 84, billing: "flat", tier: 3, teamPlan: true, sameAllowanceDowngradeTo: "pro-200" },
    ],
  },
];

export function getTool(toolId: string): Tool | undefined {
  return TOOLS.find((t) => t.id === toolId);
}
export function getPlan(tool: Tool, planId: string): Plan | undefined {
  return tool.plans.find((p) => p.id === planId);
}
/**
 * List cost for a plan at a seat count. Per-seat and individual plans scale
 * with people (each person needs their own individual subscription);
 * flat workspace plans do not.
 */
export function listCostUsd(plan: Plan, seats: number): number {
  if (plan.billing === "flat") return plan.monthlyUsd;
  return round2(plan.monthlyUsd * seats);
}
export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
