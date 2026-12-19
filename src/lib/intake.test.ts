import { describe, expect, it } from "vitest";
import { parseWorkloadLocally, validateIntakeOutput } from "./intake";

describe("intake output validation", () => {
  it("accepts a well-formed LLM-style payload", () => {
    const result = validateIntakeOutput({
      lines: [
        {
          label: "Support chat",
          modelId: "anthropic-claude-sonnet-5-5",
          requestsPerMonth: 2_000_000,
          avgInputTokens: 1500,
          avgOutputTokens: 400,
          taskType: "chat",
          quality: "good-enough",
          repeatedPrefixShare: 0.6,
          delayableShare: 0,
          inferredFields: ["repeatedPrefixShare"],
        },
      ],
    });
    expect("lines" in result && result.lines[0].modelId).toBe("anthropic-claude-sonnet-5-5");
  });

  it("rejects hallucinated models, bad enums and out-of-range shares", () => {
    const good = {
      modelId: "openai-gpt-6-luna",
      requestsPerMonth: 1000,
      avgInputTokens: 100,
      avgOutputTokens: 50,
      taskType: "chat",
      quality: "cheapest",
      repeatedPrefixShare: 0,
      delayableShare: 0,
      inferredFields: [],
    };
    expect("error" in validateIntakeOutput({ lines: [{ ...good, modelId: "gpt-99-ultra" }] })).toBe(true);
    expect("error" in validateIntakeOutput({ lines: [{ ...good, taskType: "poetry" }] })).toBe(true);
    expect("error" in validateIntakeOutput({ lines: [{ ...good, delayableShare: 2 }] })).toBe(true);
    expect("error" in validateIntakeOutput({ lines: [{ ...good, requestsPerMonth: "lots" }] })).toBe(true);
    expect("error" in validateIntakeOutput({ lines: [] })).toBe(true);
    expect("error" in validateIntakeOutput("not json")).toBe(true);
  });
});

describe("deterministic local parser", () => {
  it("extracts model, volume, tokens and shares, marking inferences", () => {
    const result = parseWorkloadLocally(
      "We run support chat on Claude Sonnet, about 2 million requests per month, " +
        "1500 input tokens and 400 output tokens each. 60% of the input is the same system prompt. " +
        "None of it can wait.",
    );
    expect(result.source).toBe("local-parser");
    expect(result.lines).toHaveLength(1);
    const line = result.lines[0];
    expect(line.modelId).toBe("anthropic-claude-sonnet-5-5");
    expect(line.requestsPerMonth).toBe(2_000_000);
    expect(line.avgInputTokens).toBe(1500);
    expect(line.avgOutputTokens).toBe(400);
    expect(line.taskType).toBe("chat");
    expect(line.repeatedPrefixShare).toBeCloseTo(0.6);
    // Quality was not stated, so it must be flagged as inferred.
    expect(line.inferredFields).toContain("quality");
    expect(result.message).toMatch(/without AI/i);
  });

  it("converts daily volume and flags defaults instead of inventing silently", () => {
    const result = parseWorkloadLocally(
      "Nightly summarisation of reports on Gemini Flash, 10k requests per day, most of it can wait overnight.",
    );
    const line = result.lines[0];
    expect(line.requestsPerMonth).toBe(300_000);
    expect(line.taskType).toBe("summarisation");
    expect(line.delayableShare).toBeGreaterThan(0);
    expect(line.inferredFields).toContain("avgInputTokens");
  });
});
