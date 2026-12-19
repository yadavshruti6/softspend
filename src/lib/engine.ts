import {
  EASY_SHARE_BY_TASK,
  MODELS,
  TASK_LABELS,
  getModel,
  requiredCapability,
  type ModelInfo,
  type QualityRequirement,
  type TaskType,
} from "./models";

export type { QualityRequirement, TaskType };

/** One workload line as entered by the user. Shares are fractions 0–1. */
export interface WorkloadLine {
  label?: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  /** Share of input tokens that are a repeated prefix (system prompt, docs…). */
  repeatedPrefixShare: number;
  /** Share of requests that can wait up to 24h (batch-eligible). */
  delayableShare: number;
}

export type LeverId = "downgrade" | "routing" | "caching" | "batch" | "meterline";

export const LEVER_LABELS: Record<LeverId, string> = {
  downgrade: "Model downgrade",
  routing: "Routing easy requests to a small model",
  caching: "Prompt caching",
  batch: "Batch API (delayable share)",
  meterline: "Meterline committed-capacity discount (20%)",
};

/**
 * Lever order, and why: each lever is applied to the cost left by the
 * previous ones, so savings telescope and can never double-count.
 * 1 downgrade (pick the right model first — it changes every later price),
 * 2 routing (split traffic before pricing cache/batch on each segment),
 * 3 caching (discounts repeated input on whatever models remain),
 * 4 batch (discounts the delayable share of the post-cache cost),
 * 5 Meterline 20% committed-capacity discount on the final optimised cost.
 */
export const LEVER_ORDER: LeverId[] = ["downgrade", "routing", "caching", "batch", "meterline"];

export const METERLINE_DISCOUNT = 0.2;

export interface ModelOption {
  modelId: string;
  provider: string;
  name: string;
  sizeClass: ModelInfo["sizeClass"];
  capability: number;
  inputPerM: number;
  outputPerM: number;
  /** Plain monthly cost of this line on this model (no levers). */
  monthlyCostUsd: number;
  tradeOff: string;
}

export interface LineResult {
  label: string;
  taskType: TaskType;
  quality: QualityRequirement;
  currentModelId: string;
  currentModelName: string;
  recommendedModelId: string;
  recommendedModelName: string;
  routingModelName: string | null;
  easyShareRouted: number;
  currentMonthlyUsd: number;
  optimisedMonthlyUsd: number;
  monthlySavingsUsd: number;
  /** Savings per lever, in LEVER_ORDER; sums exactly to monthlySavingsUsd. */
  leverSavingsUsd: Record<LeverId, number>;
  reason: string;
  topOptions: ModelOption[];
  notes: string[];
}

export interface OptimisationResult {
  lines: LineResult[];
  totalCurrentMonthlyUsd: number;
  totalOptimisedMonthlyUsd: number;
  totalMonthlySavingsUsd: number;
  totalAnnualSavingsUsd: number;
  savingsPercent: number;
  leverTotalsUsd: Record<LeverId, number>;
  /** "meterline" > $1,000/mo savings; "honest-low" < $50/mo; else "standard". */
  verdict: "meterline" | "standard" | "honest-low";
  notes: string[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;

interface Segment {
  model: ModelInfo;
  /** Fraction of the line's requests on this segment. */
  share: number;
}

/** Monthly cost of one segment, optionally with caching and/or batch applied. */
function segmentCost(
  line: WorkloadLine,
  seg: Segment,
  opts: { caching: boolean; batch: boolean },
): number {
  const requests = line.requestsPerMonth * seg.share;
  const inputTokens = requests * line.avgInputTokens;
  const outputTokens = requests * line.avgOutputTokens;
  const m = seg.model;

  let inputCost: number;
  if (opts.caching && m.cachedInputPerM !== null && line.repeatedPrefixShare > 0) {
    const cached = inputTokens * line.repeatedPrefixShare;
    inputCost =
      ((inputTokens - cached) * m.inputPerM + cached * m.cachedInputPerM) / 1e6;
  } else {
    inputCost = (inputTokens * m.inputPerM) / 1e6;
  }
  let cost = inputCost + (outputTokens * m.outputPerM) / 1e6;

  if (opts.batch && m.batchDiscount !== null && line.delayableShare > 0) {
    // Only the delayable share gets the batch price; the rest stays standard.
    // Batch discounts stack on cached prices where the provider publishes
    // batch cache rates (Anthropic/Google do; assumed for OpenAI/Mistral).
    cost = cost * (1 - line.delayableShare) + cost * line.delayableShare * (1 - m.batchDiscount);
  }
  return cost;
}

function plainCost(line: WorkloadLine, model: ModelInfo): number {
  return segmentCost(line, { model, share: 1 }, { caching: false, batch: false });
}

function tradeOff(model: ModelInfo, cheapest: boolean): string {
  const bits: string[] = [];
  if (cheapest) bits.push("Cheapest model that meets the quality bar");
  if (model.capability === 3) bits.push("frontier-class quality");
  else if (model.capability === 2) bits.push("strong mid-tier quality");
  else bits.push("small/fast — best for simple, high-volume work");
  if (model.openWeight) bits.push("open-weight");
  if (model.cachedInputPerM === null) bits.push("no published cache rate");
  if (model.batchDiscount === null) bits.push("no published batch discount");
  if (model.confidence !== "high") bits.push(`${model.confidence}-confidence pricing`);
  return bits.join("; ") + ".";
}

export function optimiseLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);
  const notes: string[] = [];
  const required = requiredCapability(line.taskType, line.quality);

  const currentCost = plainCost(line, current);

  // Candidates meeting the quality bar, cheapest plain cost first.
  const candidates = MODELS.filter((m) => m.capability >= required)
    .map((m) => ({ model: m, cost: plainCost(line, m) }))
    .sort((a, b) => a.cost - b.cost);

  const topOptions: ModelOption[] = candidates.slice(0, 3).map((c, i) => ({
    modelId: c.model.id,
    provider: c.model.provider,
    name: c.model.name,
    sizeClass: c.model.sizeClass,
    capability: c.model.capability,
    inputPerM: c.model.inputPerM,
    outputPerM: c.model.outputPerM,
    monthlyCostUsd: round2(c.cost),
    tradeOff: tradeOff(c.model, i === 0),
  }));

  // Downgrade target: cheapest candidate, but never recommend a switch that
  // costs more than staying (e.g. current model is below the quality bar).
  let recommended = candidates[0].model;
  if (candidates[0].cost >= currentCost) {
    recommended = current;
    if (current.capability < required) {
      notes.push(
        `Your current model is below the capability bar we set for ${TASK_LABELS[line.taskType]} at this quality level, and every model that clears it costs more — so we recommend staying and treating this as a quality decision, not a saving.`,
      );
    }
  }
  const afterDowngrade = plainCost(line, recommended);

  // Routing: easy share to the cheapest small model. Never for frontier
  // quality, and only when it actually saves money.
  let segments: Segment[] = [{ model: recommended, share: 1 }];
  let routingModel: ModelInfo | null = null;
  let easyShare = 0;
  let afterRouting = afterDowngrade;
  if (line.quality !== "frontier") {
    const easy = MODELS.filter((m) => m.capability >= 1)
      .map((m) => ({ model: m, cost: plainCost(line, m) }))
      .sort((a, b) => a.cost - b.cost)[0].model;
    const share = EASY_SHARE_BY_TASK[line.taskType];
    if (easy.id !== recommended.id) {
      const blended =
        plainCost(line, recommended) * (1 - share) + plainCost(line, easy) * share;
      if (blended < afterDowngrade) {
        segments = [
          { model: recommended, share: 1 - share },
          { model: easy, share },
        ];
        routingModel = easy;
        easyShare = share;
        afterRouting = blended;
      }
    }
  } else {
    notes.push("Routing skipped: frontier quality means every request stays on a frontier-class model.");
  }

  // Caching on the remaining segments.
  const afterCaching = segments.reduce(
    (s, seg) => s + segmentCost(line, seg, { caching: true, batch: false }),
    0,
  );
  if (line.repeatedPrefixShare > 0) {
    for (const seg of segments) {
      if (seg.model.cachedInputPerM === null) {
        notes.push(
          `Caching counted as $0 on ${seg.model.name}: ${seg.model.provider} publishes no cached-input rate for it.`,
        );
      }
    }
  }

  // Batch on the delayable share of the post-cache cost.
  const afterBatch = segments.reduce(
    (s, seg) => s + segmentCost(line, seg, { caching: true, batch: true }),
    0,
  );
  if (line.delayableShare > 0) {
    for (const seg of segments) {
      if (seg.model.batchDiscount === null) {
        notes.push(
          `Batch counted as $0 on ${seg.model.name}: no published batch discount we could verify` +
            (seg.model.provider === "DeepSeek"
              ? " (DeepSeek off-peak pricing is half of peak — scheduling delayable work off-peak could save more, but we don't count it)."
              : "."),
        );
      }
    }
  }

  // Meterline committed-capacity discount on top of everything.
  const optimised = afterBatch * (1 - METERLINE_DISCOUNT);

  const leverSavingsUsd: Record<LeverId, number> = {
    downgrade: round2(currentCost - afterDowngrade),
    routing: round2(afterDowngrade - afterRouting),
    caching: round2(afterRouting - afterCaching),
    batch: round2(afterCaching - afterBatch),
    meterline: round2(afterBatch - optimised),
  };

  const reason =
    recommended.id !== current.id
      ? `Switch ${TASK_LABELS[line.taskType].toLowerCase()} from ${current.name} to ${recommended.name} — it clears your quality bar at a lower per-token price` +
        (routingModel ? `, and route the easiest ${Math.round(easyShare * 100)}% to ${routingModel.name}.` : ".")
      : routingModel
        ? `Keep ${current.name} for the hard requests and route the easiest ${Math.round(easyShare * 100)}% to ${routingModel.name}.`
        : `${current.name} is already the cheapest model that clears your quality bar for this task; remaining savings come from caching, batch and Meterline capacity pricing.`;

  if (recommended.note) notes.push(`${recommended.name}: ${recommended.note}`);
  if (current.note && current.id !== recommended.id) notes.push(`${current.name}: ${current.note}`);

  return {
    label: line.label?.trim() || TASK_LABELS[line.taskType],
    taskType: line.taskType,
    quality: line.quality,
    currentModelId: current.id,
    currentModelName: `${current.provider} ${current.name}`,
    recommendedModelId: recommended.id,
    recommendedModelName: `${recommended.provider} ${recommended.name}`,
    routingModelName: routingModel ? `${routingModel.provider} ${routingModel.name}` : null,
    easyShareRouted: easyShare,
    currentMonthlyUsd: round2(currentCost),
    optimisedMonthlyUsd: round2(optimised),
    monthlySavingsUsd: round2(currentCost - optimised),
    leverSavingsUsd,
    reason,
    topOptions,
    notes,
  };
}

export function optimiseAll(lines: WorkloadLine[]): OptimisationResult {
  const results = lines.map(optimiseLine);
  const totalCurrent = results.reduce((s, r) => s + r.currentMonthlyUsd, 0);
  const totalOptimised = results.reduce((s, r) => s + r.optimisedMonthlyUsd, 0);
  const savings = totalCurrent - totalOptimised;
  const leverTotalsUsd = Object.fromEntries(
    LEVER_ORDER.map((lever) => [
      lever,
      round2(results.reduce((s, r) => s + r.leverSavingsUsd[lever], 0)),
    ]),
  ) as Record<LeverId, number>;

  return {
    lines: results,
    totalCurrentMonthlyUsd: round2(totalCurrent),
    totalOptimisedMonthlyUsd: round2(totalOptimised),
    totalMonthlySavingsUsd: round2(savings),
    totalAnnualSavingsUsd: round2(savings * 12),
    savingsPercent: totalCurrent > 0 ? Math.round((savings / totalCurrent) * 1000) / 10 : 0,
    leverTotalsUsd,
    verdict: savings > 1000 ? "meterline" : savings < 50 ? "honest-low" : "standard",
    notes: [
      "Estimates use published list prices checked 19 Dec 2026 (PRICING_SOURCES.md). Cache-write and cache-storage fees are not modelled; the repeated-prefix share is assumed to actually hit the cache.",
      "Meterline's 20% committed-capacity discount is applied last, on the already-optimised cost, and is shown as its own lever so you can see savings with and without it.",
    ],
  };
}

const TASK_TYPES: TaskType[] = [
  "chat",
  "classification-extraction",
  "summarisation",
  "code-generation",
  "rag-qa",
  "agentic",
];
const QUALITIES: QualityRequirement[] = ["frontier", "good-enough", "cheapest"];

export function validateLine(line: WorkloadLine): string[] {
  const errors: string[] = [];
  if (!getModel(line.modelId)) errors.push(`Unknown model "${line.modelId}".`);
  if (!TASK_TYPES.includes(line.taskType)) errors.push("Pick a task type for every line.");
  if (!QUALITIES.includes(line.quality)) errors.push("Pick a quality requirement for every line.");
  const num = (v: number, name: string, max: number) => {
    if (!Number.isFinite(v) || v < 0 || v > max) errors.push(`${name} must be between 0 and ${max.toLocaleString()}.`);
  };
  num(line.requestsPerMonth, "Requests/month", 1e12);
  num(line.avgInputTokens, "Avg input tokens", 2e6);
  num(line.avgOutputTokens, "Avg output tokens", 2e6);
  if (line.requestsPerMonth <= 0) errors.push("Requests/month must be above 0.");
  for (const [v, name] of [
    [line.repeatedPrefixShare, "Repeated-prefix share"],
    [line.delayableShare, "Delayable share"],
  ] as const) {
    if (!Number.isFinite(v) || v < 0 || v > 1) errors.push(`${name} must be between 0% and 100%.`);
  }
  if (line.label && line.label.length > 80) errors.push("Line label is too long (max 80 characters).");
  return errors;
}
