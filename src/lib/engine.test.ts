import { describe, expect, it } from "vitest";
import { LEVER_ORDER, optimiseAll, optimiseLine, validateLine, type WorkloadLine } from "./engine";
import { MODELS, PROVIDERS } from "./models";

const base: WorkloadLine = {
  modelId: "anthropic-claude-opus-5-5",
  requestsPerMonth: 1_000_000,
  avgInputTokens: 2000,
  avgOutputTokens: 500,
  taskType: "classification-extraction",
  quality: "good-enough",
  repeatedPrefixShare: 0.5,
  delayableShare: 0.8,
};

describe("catalogue", () => {
  it("covers at least 6 providers with flagship/mid/small where published", () => {
    expect(PROVIDERS.length).toBeGreaterThanOrEqual(6);
    for (const provider of ["OpenAI", "Anthropic", "Google", "Mistral"]) {
      const classes = MODELS.filter((m) => m.provider === provider).map((m) => m.sizeClass);
      expect(classes).toContain("flagship");
      expect(classes).toContain("mid");
      expect(classes).toContain("small");
    }
    expect(MODELS.some((m) => m.openWeight)).toBe(true);
  });
});

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    // 1M requests x (2000 in @ $4/M + 500 out @ $20/M) = 1M x ($0.008 + $0.010)
    const r = optimiseLine(base);
    expect(r.currentMonthlyUsd).toBeCloseTo(18_000, 2);
  });

  it("downgrades to the cheapest model meeting the quality bar", () => {
    const r = optimiseLine(base);
    // classification + good-enough -> capability >= 1; cheapest plain cost is
    // Ministral 3 3B ($0.10/$0.10): 1M x (2000x0.1 + 500x0.1)/1e6 = $250.
    expect(r.recommendedModelId).toBe("mistral-ministral-3-3b");
    expect(r.topOptions).toHaveLength(3);
    expect(r.topOptions[0].monthlyCostUsd).toBeCloseTo(250, 2);
    expect(r.leverSavingsUsd.downgrade).toBeCloseTo(18_000 - 250, 2);
  });

  it("frontier quality keeps a frontier-class model and skips routing", () => {
    const r = optimiseLine({ ...base, taskType: "code-generation", quality: "frontier" });
    const recommended = MODELS.find((m) => m.id === r.recommendedModelId)!;
    expect(recommended.capability).toBe(3);
    expect(r.routingModelName).toBeNull();
    expect(r.leverSavingsUsd.routing).toBe(0);
  });

  it("never double-counts: lever savings telescope to total savings", () => {
    const lines: WorkloadLine[] = [
      base,
      { ...base, modelId: "openai-gpt-6-2-sol", taskType: "chat", quality: "good-enough", repeatedPrefixShare: 0.7, delayableShare: 0.2 },
      { ...base, modelId: "google-gemini-4-carbon", taskType: "agentic", quality: "frontier", repeatedPrefixShare: 0.9, delayableShare: 0.5 },
      { ...base, modelId: "deepseek-v4-pro", taskType: "summarisation", quality: "cheapest", repeatedPrefixShare: 0.4, delayableShare: 1 },
    ];
    const result = optimiseAll(lines);
    for (const line of result.lines) {
      const leverSum = LEVER_ORDER.reduce((s, l) => s + line.leverSavingsUsd[l], 0);
      // Rounding to cents per lever allows a few cents of slack.
      expect(Math.abs(leverSum - line.monthlySavingsUsd)).toBeLessThanOrEqual(0.05);
      expect(line.optimisedMonthlyUsd).toBeLessThanOrEqual(line.currentMonthlyUsd);
      for (const lever of LEVER_ORDER) expect(line.leverSavingsUsd[lever]).toBeGreaterThanOrEqual(0);
    }
    const totalLevers = LEVER_ORDER.reduce((s, l) => s + result.leverTotalsUsd[l], 0);
    expect(Math.abs(totalLevers - result.totalMonthlySavingsUsd)).toBeLessThanOrEqual(0.1);
    expect(result.totalAnnualSavingsUsd).toBeCloseTo(result.totalMonthlySavingsUsd * 12, 1);
  });

  it("caching lever is 0 with a reason when no cache rate is published", () => {
    // Already on Ministral (no cached rate), cheapest quality: no downgrade,
    // no routing gain, caching must be exactly 0 and explained.
    const r = optimiseLine({
      ...base,
      modelId: "mistral-ministral-3-3b",
      quality: "cheapest",
      repeatedPrefixShare: 0.9,
      delayableShare: 0,
    });
    expect(r.leverSavingsUsd.caching).toBe(0);
    expect(r.notes.some((n) => n.includes("Caching counted as $0"))).toBe(true);
  });

  it("batch lever only discounts the delayable share", () => {
    const noDelay = optimiseLine({ ...base, delayableShare: 0 });
    const allDelay = optimiseLine({ ...base, delayableShare: 1 });
    expect(noDelay.leverSavingsUsd.batch).toBe(0);
    expect(allDelay.leverSavingsUsd.batch).toBeGreaterThan(0);
    // Batch saving cannot exceed 50% of the pre-batch cost.
    const preBatch = allDelay.currentMonthlyUsd
      - allDelay.leverSavingsUsd.downgrade
      - allDelay.leverSavingsUsd.routing
      - allDelay.leverSavingsUsd.caching;
    expect(allDelay.leverSavingsUsd.batch).toBeLessThanOrEqual(preBatch * 0.5 + 0.01);
  });

  it("Meterline discount is exactly 20% of the post-lever cost", () => {
    const r = optimiseLine(base);
    const preMeterline = r.optimisedMonthlyUsd / 0.8;
    expect(r.leverSavingsUsd.meterline).toBeCloseTo(preMeterline * 0.2, 1);
  });

  it("verdicts: >$1000/mo surfaces Meterline, <$50/mo is honest-low", () => {
    expect(optimiseAll([base]).verdict).toBe("meterline");
    const tiny = optimiseAll([
      { ...base, modelId: "mistral-ministral-3-3b", requestsPerMonth: 1000, quality: "cheapest", repeatedPrefixShare: 0, delayableShare: 0 },
    ]);
    expect(tiny.totalMonthlySavingsUsd).toBeLessThan(50);
    expect(tiny.verdict).toBe("honest-low");
  });

  it("validation rejects bad lines", () => {
    expect(validateLine({ ...base, modelId: "nope" }).length).toBeGreaterThan(0);
    expect(validateLine({ ...base, repeatedPrefixShare: 1.5 }).length).toBeGreaterThan(0);
    expect(validateLine({ ...base, requestsPerMonth: 0 }).length).toBeGreaterThan(0);
    expect(validateLine(base)).toEqual([]);
  });
});
