import { NextResponse } from "next/server";
import {
  INTAKE_MAX_CHARS,
  INTAKE_SYSTEM_PROMPT,
  intakeUserPrompt,
  parseWorkloadLocally,
  validateIntakeOutput,
  type IntakeResult,
} from "@/lib/intake";

/**
 * Plain-English intake endpoint.
 *
 * Abuse / cost controls (documented in ARCHITECTURE.md + PROMPTS.md):
 * - input capped at INTAKE_MAX_CHARS characters;
 * - per-IP rate limit: 10 requests/hour (in-memory; per-instance);
 * - LLM path only when INTAKE_LLM_API_KEY is set, with a hard daily spend
 *   cap (INTAKE_DAILY_BUDGET_USD, default $1/day, in-memory estimate);
 * - LLM output is schema-validated; any failure falls back to the
 *   deterministic local parser with a clear message. The tool works with
 *   AI off — the manual form never depends on this endpoint.
 */
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

let spendDay = "";
let spendUsdToday = 0;
function budgetExceeded(estimatedUsd: number): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== spendDay) {
    spendDay = today;
    spendUsdToday = 0;
  }
  const cap = Number(process.env.INTAKE_DAILY_BUDGET_USD ?? "1");
  if (spendUsdToday + estimatedUsd > cap) return true;
  spendUsdToday += estimatedUsd;
  return false;
}

async function llmIntake(text: string): Promise<IntakeResult | null> {
  const key = process.env.INTAKE_LLM_API_KEY;
  if (!key) return null;
  const baseUrl = process.env.INTAKE_LLM_BASE_URL ?? "https://api.openai.com/v1";
  const model = process.env.INTAKE_LLM_MODEL ?? "gpt-6-luna";
  // Rough pre-flight estimate at small-model prices (~$0.10/$0.50 per 1M):
  // prompt chars/4 input tokens + up to 1200 output tokens.
  const estimatedUsd = ((text.length + 3000) / 4) * (0.1 / 1e6) + 1200 * (0.5 / 1e6);
  if (budgetExceeded(estimatedUsd)) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        temperature: 0,
        max_tokens: 1200,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: INTAKE_SYSTEM_PROMPT },
          { role: "user", content: intakeUserPrompt(text) },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed: unknown = JSON.parse(content);
    const validated = validateIntakeOutput(parsed);
    if ("error" in validated) return null;
    return {
      lines: validated.lines,
      source: "llm",
      message:
        "Extracted with AI and validated against our schema. Fields marked “inferred” were guessed — please review and edit every line before calculating.",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many intake requests — please wait, or use the manual form below." },
      { status: 429 },
    );
  }
  let body: { text?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const text = (body.text ?? "").trim();
  if (!text) {
    return NextResponse.json({ error: "Describe your workload first, or use the manual form." }, { status: 400 });
  }
  if (text.length > INTAKE_MAX_CHARS) {
    return NextResponse.json(
      { error: `Please keep the description under ${INTAKE_MAX_CHARS.toLocaleString()} characters.` },
      { status: 400 },
    );
  }

  const llm = await llmIntake(text);
  if (llm) return NextResponse.json(llm);
  // Graceful fallback: no key, budget cap hit, or LLM/validation failure.
  return NextResponse.json(parseWorkloadLocally(text));
}
