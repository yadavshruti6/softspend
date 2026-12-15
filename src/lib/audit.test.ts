import { describe, expect, it } from "vitest";
import { auditAll, auditTool, validateInput, type SpendInput } from "./audit";
import { TOOLS } from "./pricing";

const base: SpendInput = {
  toolId: "cursor",
  planId: "premium",
  monthlySpendUsd: 30,
  seats: 1,
  teamSize: 1,
  useCase: "coding",
};

describe("pricing data", () => {
  it("covers all eight required tools with an official pricing URL", () => {
    expect(TOOLS.map((t) => t.id)).toEqual([
      "cursor", "github-copilot", "chatgpt", "claude", "gemini", "windsurf", "v0", "lovable",
    ]);
    for (const tool of TOOLS) expect(tool.pricingUrl).toMatch(/^https:\/\//);
  });
});

describe("auditTool", () => {
  it("flags unused seats with high confidence", () => {
    const v = auditTool({ toolId: "chatgpt", planId: "business-standard", monthlySpendUsd: 250, seats: 10, teamSize: 6, useCase: "mixed" });
    expect(v.verdict).toBe("seat-reduction");
    expect(v.monthlySavingsUsd).toBe(100); // 4 excess seats x $25
    expect(v.annualSavingsUsd).toBe(1200);
  });

  it("flags spend well above list as credits/overage", () => {
    const v = auditTool({ ...base, monthlySpendUsd: 90 });
    expect(v.verdict).toBe("credits-or-overage");
    expect(v.monthlySavingsUsd).toBe(60);
  });

  it("moves a solo team-plan seat to the individual plan", () => {
    const v = auditTool({ toolId: "claude", planId: "team-standard", monthlySpendUsd: 25, seats: 1, teamSize: 1, useCase: "writing" });
    expect(v.verdict).toBe("cheaper-plan-same-vendor");
    expect(v.recommendedMonthlyUsd).toBe(20);
  });

  it("downgrades v0 Business to Plus at the same credit tier", () => {
    const v = auditTool({ toolId: "v0", planId: "business", monthlySpendUsd: 300, seats: 3, teamSize: 3, useCase: "coding" });
    expect(v.headline).toContain("Plus");
    expect(v.monthlySavingsUsd).toBe(210); // 3 x ($100-$30)
  });

  it("suggests annual billing where the vendor publishes a discount", () => {
    const v = auditTool({ toolId: "claude", planId: "pro", monthlySpendUsd: 20, seats: 1, teamSize: 1, useCase: "writing" });
    expect(v.verdict).toBe("annual-billing");
    expect(v.monthlySavingsUsd).toBe(3);
  });

  it("says right-plan when spend matches a well-priced plan", () => {
    const v = auditTool({ toolId: "github-copilot", planId: "pro", monthlySpendUsd: 10, seats: 1, teamSize: 1, useCase: "coding" });
    expect(v.verdict).toBe("right-plan");
    expect(v.monthlySavingsUsd).toBe(0);
  });

  it("handles free plans and zero spend", () => {
    const v = auditTool({ toolId: "gemini", planId: "free", monthlySpendUsd: 0, seats: 1, teamSize: 3, useCase: "research" });
    expect(v.verdict).toBe("right-plan");
    expect(v.monthlySavingsUsd).toBe(0);
  });

  it("never claims savings larger than current spend", () => {
    const v = auditTool({ toolId: "chatgpt", planId: "pro-500", monthlySpendUsd: 500, seats: 1, teamSize: 1, useCase: "writing" });
    expect(v.monthlySavingsUsd).toBeGreaterThan(0);
    expect(v.monthlySavingsUsd).toBeLessThanOrEqual(500);
    expect(v.recommendedMonthlyUsd).toBeGreaterThanOrEqual(0);
  });

  it("rejects invalid inputs", () => {
    expect(validateInput({ ...base, toolId: "nope" }).length).toBeGreaterThan(0);
    expect(validateInput({ ...base, planId: "nope" }).length).toBeGreaterThan(0);
    expect(validateInput({ ...base, monthlySpendUsd: -5 }).length).toBeGreaterThan(0);
    expect(validateInput({ ...base, seats: 0 }).length).toBeGreaterThan(0);
    expect(validateInput({ ...base, teamSize: 1.5 }).length).toBeGreaterThan(0);
    expect(() => auditTool({ ...base, seats: 0 })).toThrow();
  });
});

describe("auditAll", () => {
  it("totals savings and flags duplicate general assistants without double-counting", () => {
    const r = auditAll([
      { toolId: "chatgpt", planId: "plus", monthlySpendUsd: 20, seats: 1, teamSize: 4, useCase: "writing" },
      { toolId: "claude", planId: "pro", monthlySpendUsd: 20, seats: 1, teamSize: 4, useCase: "writing" },
      { toolId: "chatgpt", planId: "business-standard", monthlySpendUsd: 250, seats: 10, teamSize: 6, useCase: "mixed" },
    ]);
    expect(r.totalCurrentMonthlyUsd).toBe(290);
    expect(r.totalMonthlySavingsUsd).toBe(103); // $100 seats + $3 Claude annual
    expect(r.totalAnnualSavingsUsd).toBe(1236);
    expect(r.notes.some((n) => n.includes("general AI assistants"))).toBe(true);
  });

  it("throws on an empty audit", () => {
    expect(() => auditAll([])).toThrow();
  });
});
