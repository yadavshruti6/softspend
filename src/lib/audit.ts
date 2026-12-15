import { TOOLS, getPlan, getTool, listCostUsd, round2, type Plan, type Tool, type UseCase } from "./pricing";

export type VerdictKind =
  | "right-plan"
  | "cheaper-plan-same-vendor"
  | "cheaper-alternative"
  | "credits-or-overage"
  | "annual-billing"
  | "seat-reduction";

export interface SpendInput {
  toolId: string;
  planId: string;
  /** What the team actually pays per month for this tool, USD. */
  monthlySpendUsd: number;
  seats: number;
  teamSize: number;
  useCase: UseCase;
}

export interface ToolVerdict {
  toolId: string;
  toolName: string;
  planName: string;
  verdict: VerdictKind;
  headline: string;
  reasoning: string;
  currentMonthlyUsd: number;
  recommendedMonthlyUsd: number;
  monthlySavingsUsd: number;
  annualSavingsUsd: number;
  confidence: "high" | "medium" | "low";
  listCostUsd: number;
}

export interface AuditResult {
  verdicts: ToolVerdict[];
  totalCurrentMonthlyUsd: number;
  totalMonthlySavingsUsd: number;
  totalAnnualSavingsUsd: number;
  savingsPercent: number;
  notes: string[];
}

interface Candidate {
  verdict: VerdictKind;
  headline: string;
  reasoning: string;
  recommendedMonthlyUsd: number;
  confidence: ToolVerdict["confidence"];
}

const USE_CASES: UseCase[] = ["coding", "writing", "data", "research", "mixed"];

export function validateInput(input: SpendInput): string[] {
  const errors: string[] = [];
  const tool = getTool(input.toolId);
  if (!tool) errors.push(`Unknown tool: ${input.toolId}`);
  else if (!getPlan(tool, input.planId)) errors.push(`Unknown plan ${input.planId} for ${tool.name}`);
  if (!Number.isFinite(input.monthlySpendUsd) || input.monthlySpendUsd < 0)
    errors.push("Monthly spend must be a number of $0 or more.");
  if (input.monthlySpendUsd > 1_000_000) errors.push("Monthly spend looks too large — check the amount.");
  if (!Number.isInteger(input.seats) || input.seats < 1 || input.seats > 100_000)
    errors.push("Seats must be a whole number of at least 1.");
  if (!Number.isInteger(input.teamSize) || input.teamSize < 1 || input.teamSize > 100_000)
    errors.push("Team size must be a whole number of at least 1.");
  if (!USE_CASES.includes(input.useCase)) errors.push(`Unknown use case: ${input.useCase}`);
  return errors;
}

function money(n: number): string {
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: n % 1 === 0 ? 0 : 2 })}`;
}

/**
 * Cheapest comparable alternative: same category, serves the use case, and at
 * least the current plan's usage tier (comparing a pro tier to an entry tier
 * would manufacture savings that aren't real).
 */
function cheapestAlternative(current: Tool, currentPlan: Plan, input: SpendInput): { tool: Tool; plan: Plan; cost: number } | null {
  let best: { tool: Tool; plan: Plan; cost: number } | null = null;
  for (const tool of TOOLS) {
    if (tool.id === current.id) continue;
    // Only compare like-for-like categories: coding editors vs coding editors,
    // general assistants vs general assistants, app builders vs app builders.
    if (tool.category !== current.category) continue;
    if (!tool.useCases.includes(input.useCase)) continue;
    for (const plan of tool.plans) {
      if (plan.legacy || plan.monthlyUsd === 0) continue;
      if (plan.tier < currentPlan.tier) continue;
      // A team buying seats needs a per-seat or flat plan, not a personal one,
      // unless it is a single seat.
      if (input.seats > 1 && plan.billing === "individual") continue;
      if (input.seats === 1 && plan.teamPlan) continue;
      const cost = listCostUsd(plan, input.seats);
      if (!best || cost < best.cost) best = { tool, plan, cost };
    }
  }
  return best;
}

function candidatesFor(tool: Tool, plan: Plan, input: SpendInput): Candidate[] {
  const out: Candidate[] = [];
  const spend = input.monthlySpendUsd;
  const list = listCostUsd(plan, input.seats);

  // 1. More paid seats than people on the team.
  if (plan.billing === "per-seat" && input.seats > input.teamSize && plan.monthlyUsd > 0) {
    const excess = input.seats - input.teamSize;
    out.push({
      verdict: "seat-reduction",
      headline: `Remove ${excess} unused seat${excess === 1 ? "" : "s"}`,
      reasoning: `You pay for ${input.seats} seats for a team of ${input.teamSize}, so ${excess} seat${excess === 1 ? " is" : "s are"} unused at ${money(plan.monthlyUsd)}/seat/month.`,
      recommendedMonthlyUsd: round2(spend - excess * plan.monthlyUsd),
      confidence: "high",
    });
  }

  // 2. Paying well above list price: overage credits / top-ups / stale seats.
  if (list > 0 && spend > list * 1.2 && spend - list >= 10) {
    out.push({
      verdict: "credits-or-overage",
      headline: "Spend is above list price — check credits and overage",
      reasoning: `List price for ${plan.name} at ${input.seats} seat${input.seats === 1 ? "" : "s"} is ${money(list)}/month but you pay ${money(spend)}, so about ${money(round2(spend - list))}/month is overage, credit top-ups, or seats you no longer use.`,
      recommendedMonthlyUsd: list,
      confidence: "medium",
    });
  }

  // 3. Team plan bought for one person (or a flat team plan for a tiny team).
  if (plan.teamPlan && input.seats === 1) {
    const individual = tool.plans
      .filter((p) => !p.legacy && !p.teamPlan && p.monthlyUsd > 0 && p.tier <= plan.tier)
      .sort((a, b) => b.tier - a.tier || a.monthlyUsd - b.monthlyUsd)[0];
    if (individual && individual.monthlyUsd < spend) {
      out.push({
        verdict: "cheaper-plan-same-vendor",
        headline: `Switch to ${individual.name}`,
        reasoning: `${plan.name} is a team plan but only one seat is in use, and ${tool.vendor}'s individual ${individual.name} plan covers a single user for ${money(individual.monthlyUsd)}/month.`,
        recommendedMonthlyUsd: individual.monthlyUsd,
        confidence: "high",
      });
    }
  }
  if (plan.billing === "flat" && plan.teamPlan && input.teamSize <= 2) {
    const individual = tool.plans
      .filter((p) => !p.legacy && !p.teamPlan && p.monthlyUsd > 0)
      .sort((a, b) => a.monthlyUsd - b.monthlyUsd)[0];
    if (individual) {
      const cost = round2(individual.monthlyUsd * input.teamSize);
      if (cost < spend) {
        out.push({
          verdict: "cheaper-plan-same-vendor",
          headline: `Use ${individual.name} instead of the flat team plan`,
          reasoning: `${plan.name} is a flat ${money(plan.monthlyUsd)}/month workspace, but a team of ${input.teamSize} can use ${individual.name} at ${money(individual.monthlyUsd)}/person/month for ${money(cost)}/month total.`,
          recommendedMonthlyUsd: cost,
          confidence: "medium",
        });
      }
    }
  }

  // 4. Same-credit / same-tier cheaper plan from the same vendor
  //    (e.g. v0 Business vs Plus at identical included credits,
  //     Lovable Business vs Pro at identical credit tiers).
  const sameTierCheaper =
    (plan.sameAllowanceDowngradeTo ? getPlan(tool, plan.sameAllowanceDowngradeTo) : undefined) ??
    tool.plans
      .filter((p) => !p.legacy && p.id !== plan.id && p.tier === plan.tier && p.billing === plan.billing && listCostUsd(p, input.seats) < list)
      .sort((a, b) => listCostUsd(a, input.seats) - listCostUsd(b, input.seats))[0];
  if (sameTierCheaper && listCostUsd(sameTierCheaper, input.seats) < spend) {
    out.push({
      verdict: "cheaper-plan-same-vendor",
      headline: `Downgrade to ${sameTierCheaper.name}`,
      reasoning: `${sameTierCheaper.name} sits at the same usage tier as ${plan.name} for ${money(listCostUsd(sameTierCheaper, input.seats))}/month instead of ${money(list)}/month — keep ${plan.name} only if you need its governance/privacy controls.`,
      recommendedMonthlyUsd: listCostUsd(sameTierCheaper, input.seats),
      confidence: "medium",
    });
  }

  // 5. Top-tier plan for a small team whose use case is not heavy coding:
  //    trial the mid tier for a month before renewing the top tier.
  if (plan.tier >= 3 && plan.monthlyUsd >= 100 && input.teamSize <= 5 && input.useCase !== "coding") {
    const mid = tool.plans
      .filter((p) => !p.legacy && p.tier === 2 && !p.teamPlan)
      .sort((a, b) => a.monthlyUsd - b.monthlyUsd)[0];
    if (mid && listCostUsd(mid, input.seats) < spend) {
      out.push({
        verdict: "cheaper-plan-same-vendor",
        headline: `Trial ${mid.name} before renewing ${plan.name}`,
        reasoning: `${plan.name} at ${money(plan.monthlyUsd)}/month is a top usage tier, and a team of ${input.teamSize} using it mainly for ${input.useCase} can usually trial ${mid.name} at ${money(mid.monthlyUsd)}/month and upgrade back only if limits bite.`,
        recommendedMonthlyUsd: listCostUsd(mid, input.seats),
        confidence: "low",
      });
    }
  }

  // 6. Annual billing discount published by the vendor.
  if (plan.annualMonthlyUsd !== undefined && plan.monthlyUsd > plan.annualMonthlyUsd) {
    const annualCost = plan.billing === "flat" ? plan.annualMonthlyUsd : round2(plan.annualMonthlyUsd * input.seats);
    // Only claim it when current spend looks like monthly billing at list.
    if (spend >= list * 0.95 && annualCost < spend) {
      out.push({
        verdict: "annual-billing",
        headline: "Switch to annual billing",
        reasoning: `${tool.vendor} lists ${plan.name} at ${money(plan.monthlyUsd)}/month billed monthly versus about ${money(plan.annualMonthlyUsd)}/month billed annually, so annual billing saves without changing the plan.`,
        recommendedMonthlyUsd: annualCost,
        confidence: "high",
      });
    }
  }

  // 7. Cheaper like-for-like alternative from another vendor.
  const alt = cheapestAlternative(tool, plan, input);
  if (alt && alt.cost < spend * 0.8 && spend - alt.cost >= 10) {
    out.push({
      verdict: "cheaper-alternative",
      headline: `Consider ${alt.tool.name} ${alt.plan.name}`,
      reasoning: `For ${input.useCase} work, ${alt.tool.name} ${alt.plan.name} lists at ${money(alt.cost)}/month for your seat count versus the ${money(spend)}/month you pay ${tool.name} today — validate feature fit${alt.plan.billing === "flat" ? " and included usage credits" : ""} before switching.`,
      recommendedMonthlyUsd: alt.cost,
      confidence: "low",
    });
  }

  return out.filter((c) => c.recommendedMonthlyUsd < spend && c.recommendedMonthlyUsd >= 0);
}

const CONFIDENCE_WEIGHT = { high: 3, medium: 2, low: 1 } as const;

export function auditTool(input: SpendInput): ToolVerdict {
  const errors = validateInput(input);
  if (errors.length) throw new Error(errors.join(" "));
  const tool = getTool(input.toolId)!;
  const plan = getPlan(tool, input.planId)!;
  const list = listCostUsd(plan, input.seats);
  const spend = round2(input.monthlySpendUsd);

  const candidates = candidatesFor(tool, plan, input);
  // Fix your own house first: a low-confidence vendor switch never headlines
  // over a high/medium-confidence fix (unused seats, annual billing, ...).
  const pool = candidates.some((c) => c.confidence !== "low")
    ? candidates.filter((c) => c.confidence !== "low")
    : candidates;
  const scored = pool
    .map((c) => ({ c, score: (spend - c.recommendedMonthlyUsd) * (0.4 + 0.2 * CONFIDENCE_WEIGHT[c.confidence]) }))
    .sort((a, b) => b.score - a.score);
  const best = scored[0]?.c;

  if (!best) {
    return {
      toolId: tool.id,
      toolName: tool.name,
      planName: plan.name,
      verdict: "right-plan",
      headline: "You're on the right plan",
      reasoning:
        plan.monthlyUsd === 0
          ? `${plan.name} is free and your spend matches it, so there is nothing to save here.`
          : `Your ${money(spend)}/month is in line with the ${money(list)}/month list price for ${plan.name} at your seat count, and no cheaper same-tier plan or like-for-like alternative beats it.`,
      currentMonthlyUsd: spend,
      recommendedMonthlyUsd: spend,
      monthlySavingsUsd: 0,
      annualSavingsUsd: 0,
      confidence: "high",
      listCostUsd: list,
    };
  }

  const monthlySavings = round2(Math.min(spend, spend - best.recommendedMonthlyUsd));
  return {
    toolId: tool.id,
    toolName: tool.name,
    planName: plan.name,
    verdict: best.verdict,
    headline: best.headline,
    reasoning: best.reasoning,
    currentMonthlyUsd: spend,
    recommendedMonthlyUsd: round2(spend - monthlySavings),
    monthlySavingsUsd: monthlySavings,
    annualSavingsUsd: round2(monthlySavings * 12),
    confidence: best.confidence,
    listCostUsd: list,
  };
}

export function auditAll(inputs: SpendInput[]): AuditResult {
  if (!inputs.length) throw new Error("Add at least one tool to audit.");
  const verdicts = inputs.map(auditTool);
  const notes: string[] = [];

  // Duplicate general assistants: paying for 2+ overlapping chat subscriptions
  // is a consolidation flag. We surface it as a note, not counted savings,
  // to avoid double-counting against per-tool verdicts.
  const general = inputs.filter((i) => getTool(i.toolId)?.category === "general" && i.monthlySpendUsd > 0);
  if (general.length >= 2) {
    const names = general.map((i) => getTool(i.toolId)!.name).join(", ");
    notes.push(
      `You pay for ${general.length} general AI assistants (${names}). Consolidating to one primary assistant is often the single biggest saving — not counted above because it depends on which workflows each one owns.`,
    );
  }
  const coding = inputs.filter((i) => getTool(i.toolId)?.category === "coding" && i.monthlySpendUsd > 0);
  if (coding.length >= 2) {
    const names = coding.map((i) => getTool(i.toolId)!.name).join(", ");
    notes.push(
      `You pay for ${coding.length} coding assistants (${names}). Check whether every seat genuinely uses both before renewing either.`,
    );
  }

  const totalCurrent = round2(verdicts.reduce((s, v) => s + v.currentMonthlyUsd, 0));
  const totalMonthly = round2(verdicts.reduce((s, v) => s + v.monthlySavingsUsd, 0));
  return {
    verdicts,
    totalCurrentMonthlyUsd: totalCurrent,
    totalMonthlySavingsUsd: totalMonthly,
    totalAnnualSavingsUsd: round2(totalMonthly * 12),
    savingsPercent: totalCurrent > 0 ? round2((totalMonthly / totalCurrent) * 100) : 0,
    notes,
  };
}
