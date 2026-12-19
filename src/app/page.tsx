"use client";
import { useEffect, useState } from "react";
import { MODELS, PROVIDERS, QUALITY_LABELS, TASK_LABELS, type QualityRequirement, type TaskType } from "@/lib/models";
import type { OptimisationResult, WorkloadLine } from "@/lib/engine";
import type { IntakeLine, IntakeResult } from "@/lib/intake";
import { Results } from "@/components/Results";
import { LeadForm } from "@/components/LeadForm";

interface Row extends WorkloadLine {
  key: number;
  inferredFields: string[];
}

const STORAGE_KEY = "softspend-workload-v2";
let nextKey = 100;

const defaultRows: Row[] = [
  {
    key: 1,
    label: "Support chat",
    modelId: "anthropic-claude-sonnet-5-5",
    requestsPerMonth: 2_000_000,
    avgInputTokens: 1500,
    avgOutputTokens: 400,
    taskType: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0.6,
    delayableShare: 0,
    inferredFields: [],
  },
  {
    key: 2,
    label: "Ticket classification",
    modelId: "openai-gpt-6-2-sol",
    requestsPerMonth: 5_000_000,
    avgInputTokens: 800,
    avgOutputTokens: 60,
    taskType: "classification-extraction",
    quality: "good-enough",
    repeatedPrefixShare: 0.3,
    delayableShare: 0.8,
    inferredFields: [],
  },
];

const EXAMPLE =
  "We run support chat on Claude Sonnet, about 2 million requests per month, 1500 input tokens and 400 output tokens each, 60% of the input is the same system prompt. " +
  "We also classify tickets with GPT-6.2 Sol, 5 million requests a month, 800 input and 60 output tokens, and 80% can wait overnight.";

function InferredTag({ row, field }: { row: Row; field: string }) {
  if (!row.inferredFields.some((f) => f.startsWith(field))) return null;
  return (
    <span className="ml-1 rounded bg-amber-100 px-1 py-0.5 text-[10px] font-bold uppercase text-amber-800">
      inferred — check
    </span>
  );
}

export default function Home() {
  const [rows, setRows] = useState<Row[]>(defaultRows);
  const [description, setDescription] = useState("");
  const [intakeMessage, setIntakeMessage] = useState("");
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [result, setResult] = useState<OptimisationResult | null>(null);
  const [auditId, setAuditId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Persist form state across reloads. One-time hydration from localStorage
  // after mount (server renders defaults; saved state replaces them once).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { rows?: Row[]; description?: string };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time localStorage hydration
        if (parsed.rows?.length) setRows(parsed.rows);
        if (parsed.description) setDescription(parsed.description);
      }
    } catch {
      /* corrupted storage: keep defaults */
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ rows, description }));
    } catch {
      /* storage unavailable */
    }
  }, [rows, description]);

  function update(key: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }
  function addRow() {
    setRows((rs) => [
      ...rs,
      {
        key: nextKey++,
        label: "",
        modelId: "openai-gpt-6-1-terra",
        requestsPerMonth: 100_000,
        avgInputTokens: 1000,
        avgOutputTokens: 300,
        taskType: "chat" as TaskType,
        quality: "good-enough" as QualityRequirement,
        repeatedPrefixShare: 0,
        delayableShare: 0,
        inferredFields: [],
      },
    ]);
  }
  function removeRow(key: number) {
    setRows((rs) => (rs.length > 1 ? rs.filter((r) => r.key !== key) : rs));
  }

  async function runIntake() {
    setIntakeLoading(true);
    setError("");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: description }),
      });
      const data = (await res.json()) as IntakeResult & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Intake failed — please use the manual form below.");
      if (!data.lines?.length) {
        setIntakeMessage(data.message);
        return;
      }
      setRows(
        data.lines.map((line: IntakeLine) => ({ ...line, key: nextKey++, inferredFields: line.inferredFields ?? [] })),
      );
      setIntakeMessage(data.message);
      setResult(null);
      document.getElementById("workload")?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      setIntakeMessage(
        err instanceof Error ? err.message : "Intake failed — please use the manual form below. It works without AI.",
      );
    } finally {
      setIntakeLoading(false);
    }
  }

  async function calculate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const inputs: WorkloadLine[] = rows.map((r) => ({
        label: r.label || undefined,
        modelId: r.modelId,
        requestsPerMonth: Number(r.requestsPerMonth),
        avgInputTokens: Number(r.avgInputTokens),
        avgOutputTokens: Number(r.avgOutputTokens),
        taskType: r.taskType,
        quality: r.quality,
        repeatedPrefixShare: Number(r.repeatedPrefixShare),
        delayableShare: Number(r.delayableShare),
      }));
      const res = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs }),
      });
      const data = (await res.json()) as { id?: string | null; result?: OptimisationResult; error?: string };
      if (!res.ok || !data.result) throw new Error(data.error ?? "Calculation failed.");
      setResult(data.result);
      setAuditId(data.id ?? null);
      setCopied(false);
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Calculation failed.");
    } finally {
      setLoading(false);
    }
  }

  const shareUrl = auditId && typeof window !== "undefined" ? `${window.location.origin}/audit/${auditId}` : null;

  return (
    <main>
      <section className="mx-auto max-w-4xl px-4 pb-8 pt-14 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">SoftSpend by Meterline</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
          How much is your LLM bill overpaying?
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
          Describe your LLM API workload — or enter it line by line — and see what you&apos;d pay with the
          right model, routing, prompt caching, batch pricing and Meterline&apos;s 20% committed-capacity
          discount. Free, no email needed to see results.
        </p>
        <p className="mt-3 text-sm text-slate-500">
          Prices checked against official provider pages on 19 Dec 2026 · OpenAI, Anthropic, Google, Mistral,
          DeepSeek and open-weight Llama · Every lever shown separately, nothing double-counted.
        </p>
      </section>

      <section className="mx-auto max-w-4xl px-4 pb-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-bold">Describe your workload in plain English</h2>
          <p className="mt-1 text-sm text-slate-600">
            We&apos;ll turn it into editable workload lines below. Anything we had to guess is marked
            “inferred — check”. Prefer typing numbers? Skip this and use the form — it works without AI.
          </p>
          <label htmlFor="description" className="mt-4">Your workload</label>
          <textarea
            id="description"
            rows={4}
            maxLength={4000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={EXAMPLE}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
          />
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={runIntake}
              disabled={intakeLoading || !description.trim()}
              className="rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
            >
              {intakeLoading ? "Extracting…" : "Extract workload lines"}
            </button>
            <button
              type="button"
              onClick={() => setDescription(EXAMPLE)}
              className="text-sm font-semibold text-emerald-700 underline"
            >
              Try an example
            </button>
          </div>
          {intakeMessage && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{intakeMessage}</p>
          )}
        </div>
      </section>

      <section id="workload" className="mx-auto max-w-4xl scroll-mt-6 px-4 pb-10">
        <form onSubmit={calculate} className="space-y-4">
          <h2 className="text-xl font-extrabold">Your workload lines</h2>
          {rows.map((row, idx) => (
            <fieldset key={row.key} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <legend className="px-1 text-sm font-bold">Line {idx + 1}</legend>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label htmlFor={`label-${row.key}`}>Label (optional)</label>
                  <input id={`label-${row.key}`} value={row.label ?? ""} onChange={(e) => update(row.key, { label: e.target.value })} placeholder="e.g. Support chat" />
                </div>
                <div>
                  <label htmlFor={`model-${row.key}`}>Current model<InferredTag row={row} field="modelId" /></label>
                  <select id={`model-${row.key}`} value={row.modelId} onChange={(e) => update(row.key, { modelId: e.target.value })}>
                    {PROVIDERS.map((provider) => (
                      <optgroup key={provider} label={provider}>
                        {MODELS.filter((m) => m.provider === provider).map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.name} ({m.sizeClass}) — ${m.inputPerM}/${m.outputPerM} per 1M
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`task-${row.key}`}>Task type<InferredTag row={row} field="taskType" /></label>
                  <select id={`task-${row.key}`} value={row.taskType} onChange={(e) => update(row.key, { taskType: e.target.value as TaskType })}>
                    {(Object.keys(TASK_LABELS) as TaskType[]).map((t) => (
                      <option key={t} value={t}>{TASK_LABELS[t]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`quality-${row.key}`}>Quality requirement<InferredTag row={row} field="quality" /></label>
                  <select id={`quality-${row.key}`} value={row.quality} onChange={(e) => update(row.key, { quality: e.target.value as QualityRequirement })}>
                    {(Object.keys(QUALITY_LABELS) as QualityRequirement[]).map((q) => (
                      <option key={q} value={q}>{QUALITY_LABELS[q]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`req-${row.key}`}>Requests / month<InferredTag row={row} field="requestsPerMonth" /></label>
                  <input id={`req-${row.key}`} type="number" min={1} required value={row.requestsPerMonth} onChange={(e) => update(row.key, { requestsPerMonth: Number(e.target.value) })} />
                </div>
                <div>
                  <label htmlFor={`in-${row.key}`}>Avg input tokens<InferredTag row={row} field="avgInputTokens" /></label>
                  <input id={`in-${row.key}`} type="number" min={0} required value={row.avgInputTokens} onChange={(e) => update(row.key, { avgInputTokens: Number(e.target.value) })} />
                </div>
                <div>
                  <label htmlFor={`out-${row.key}`}>Avg output tokens<InferredTag row={row} field="avgOutputTokens" /></label>
                  <input id={`out-${row.key}`} type="number" min={0} required value={row.avgOutputTokens} onChange={(e) => update(row.key, { avgOutputTokens: Number(e.target.value) })} />
                </div>
                <div>
                  <label htmlFor={`prefix-${row.key}`}>Repeated-prefix share %<InferredTag row={row} field="repeatedPrefixShare" /></label>
                  <input
                    id={`prefix-${row.key}`}
                    type="number" min={0} max={100} required
                    value={Math.round(row.repeatedPrefixShare * 100)}
                    onChange={(e) => update(row.key, { repeatedPrefixShare: Number(e.target.value) / 100 })}
                  />
                  <p className="mt-1 text-xs text-slate-500">Share of input that repeats every request (system prompt, docs).</p>
                </div>
                <div>
                  <label htmlFor={`delay-${row.key}`}>Delayable up to 24h %<InferredTag row={row} field="delayableShare" /></label>
                  <input
                    id={`delay-${row.key}`}
                    type="number" min={0} max={100} required
                    value={Math.round(row.delayableShare * 100)}
                    onChange={(e) => update(row.key, { delayableShare: Number(e.target.value) / 100 })}
                  />
                  <p className="mt-1 text-xs text-slate-500">Share that can run on a batch API overnight.</p>
                </div>
              </div>
              {rows.length > 1 && (
                <button type="button" onClick={() => removeRow(row.key)} className="mt-3 text-sm font-semibold text-red-600 underline">
                  Remove line
                </button>
              )}
            </fieldset>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={addRow} className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold hover:bg-slate-50">
              + Add workload line
            </button>
            <button disabled={loading} className="rounded-full bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
              {loading ? "Calculating…" : "Calculate my savings"}
            </button>
          </div>
          {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">{error}</p>}
        </form>
      </section>

      {result && (
        <section id="results" className="mx-auto max-w-4xl scroll-mt-6 space-y-4 px-4 pb-14">
          <Results result={result} />
          {shareUrl && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold">Share this report</h3>
              <p className="mt-1 break-all text-sm text-slate-600">{shareUrl}</p>
              <p className="mt-1 text-xs text-slate-500">
                The shared page shows only the workload and savings — never your email or company.
              </p>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(shareUrl);
                  setCopied(true);
                }}
                className="mt-3 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-700"
              >
                {copied ? "Copied" : "Copy share link"}
              </button>
            </div>
          )}
          <LeadForm auditId={auditId} variant={result.verdict === "honest-low" ? "price-drop" : "report"} />
        </section>
      )}

      <section className="mx-auto max-w-4xl px-4 pb-16">
        <h2 className="text-xl font-extrabold">How the estimate works</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
          <li><strong>Model downgrade</strong> — the cheapest model that clears the quality bar for your task (tiers justified in our MODEL_TIERS doc).</li>
          <li><strong>Routing</strong> — the easiest share of requests goes to a small model (never when you require frontier quality).</li>
          <li><strong>Prompt caching</strong> — your repeated-prefix share is billed at the provider&apos;s published cache rate, where one exists.</li>
          <li><strong>Batch</strong> — your delayable share gets the provider&apos;s published batch discount, where one exists.</li>
          <li><strong>Meterline</strong> — 20% committed-capacity discount on the already-optimised cost.</li>
        </ol>
        <p className="mt-3 text-sm text-slate-600">
          Each lever applies to the cost left by the previous one, so savings are never double-counted. If we
          find under $50/month, we&apos;ll say so instead of inventing savings.
        </p>
      </section>
    </main>
  );
}
