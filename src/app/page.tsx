"use client";
import { useMemo, useState } from "react";
import { TOOLS, getTool, listCostUsd, type UseCase } from "@/lib/pricing";
import type { AuditResult, SpendInput } from "@/lib/audit";
import { Results } from "@/components/Results";
import { LeadForm } from "@/components/LeadForm";

interface Row extends SpendInput { key: number }
let nextKey = 3;
const initialRows: Row[] = [
  { key: 1, toolId: "cursor", planId: "teams-premium", monthlySpendUsd: 300, seats: 10, teamSize: 8, useCase: "coding" },
  { key: 2, toolId: "chatgpt", planId: "business-standard", monthlySpendUsd: 200, seats: 8, teamSize: 8, useCase: "mixed" },
];

export default function Home() {
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [result, setResult] = useState<AuditResult | null>(null);
  const [auditId, setAuditId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const totalSpend = useMemo(() => rows.reduce((s, r) => s + (Number(r.monthlySpendUsd) || 0), 0), [rows]);

  function update(key: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }
  function changeTool(row: Row, toolId: string) {
    const tool = getTool(toolId)!;
    const plan = tool.plans.find((p) => p.monthlyUsd > 0 && !p.legacy) ?? tool.plans[0];
    update(row.key, { toolId, planId: plan.id, monthlySpendUsd: listCostUsd(plan, row.seats) });
  }
  function addRow() {
    setRows((rs) => [...rs, { key: nextKey++, toolId: "claude", planId: "pro", monthlySpendUsd: 20, seats: 1, teamSize: rs[0]?.teamSize ?? 1, useCase: "mixed" }]);
  }

  async function runAudit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const inputs: SpendInput[] = rows.map((r) => ({
        toolId: r.toolId,
        planId: r.planId,
        useCase: r.useCase,
        monthlySpendUsd: Number(r.monthlySpendUsd),
        seats: Number(r.seats),
        teamSize: Number(r.teamSize),
      }));
      const res = await fetch("/api/audits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs }),
      });
      const data = (await res.json()) as { id?: string | null; result?: AuditResult; error?: string };
      if (!res.ok || !data.result) throw new Error(data.error ?? "Audit failed.");
      setResult(data.result);
      setAuditId(data.id ?? null);
      document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audit failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <section className="bg-gradient-to-b from-emerald-50 to-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-14 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">Built for startups paying for AI tools</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            Your team is probably overpaying for AI. Find out in 60 seconds.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600">
            Enter what you pay for Cursor, ChatGPT, Claude, Copilot and more. SoftSpend checks every plan against
            current list prices and shows exactly where the overspend is — free, no email required.
          </p>
          <a href="#audit" className="mt-6 inline-block rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white shadow hover:bg-emerald-700">
            Audit my AI spend — free
          </a>
          <div className="mx-auto mt-10 grid max-w-3xl gap-4 text-left sm:grid-cols-3">
            {[
              ["Real list prices", "Every plan price is traced to the vendor's official pricing page, checked 15 Dec 2026."],
              ["No email gate", "See your full per-tool breakdown instantly. Email is only for the downloadable report."],
              ["Honest verdicts", "If you're on the right plan, we say so. Savings are never double-counted."],
            ].map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <h2 className="font-bold">{title}</h2>
                <p className="mt-1 text-sm text-slate-600">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="audit" className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-extrabold">1. Enter your AI spend</h2>
        <p className="mt-1 text-sm text-slate-600">One row per tool. The example below is editable — replace it with your real numbers.</p>
        <form onSubmit={runAudit} className="mt-6 space-y-4">
          {rows.map((row) => {
            const tool = getTool(row.toolId)!;
            return (
              <div key={row.key} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
                <div>
                  <label>Tool</label>
                  <select value={row.toolId} onChange={(e) => changeTool(row, e.target.value)}>
                    {TOOLS.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div>
                  <label>Plan</label>
                  <select value={row.planId} onChange={(e) => update(row.key, { planId: e.target.value })}>
                    {tool.plans.map((p) => <option key={p.id} value={p.id}>{p.name} — ${p.monthlyUsd}/mo</option>)}
                  </select>
                </div>
                <div>
                  <label>Monthly spend ($)</label>
                  <input type="number" min={0} step="0.01" required value={row.monthlySpendUsd} onChange={(e) => update(row.key, { monthlySpendUsd: Number(e.target.value) })} />
                </div>
                <div>
                  <label>Seats paid</label>
                  <input type="number" min={1} step={1} required value={row.seats} onChange={(e) => update(row.key, { seats: Number(e.target.value) })} />
                </div>
                <div>
                  <label>Team size</label>
                  <input type="number" min={1} step={1} required value={row.teamSize} onChange={(e) => update(row.key, { teamSize: Number(e.target.value) })} />
                </div>
                <div>
                  <label>Main use case</label>
                  <select value={row.useCase} onChange={(e) => update(row.key, { useCase: e.target.value as UseCase })}>
                    <option value="coding">Coding</option>
                    <option value="writing">Writing</option>
                    <option value="data">Data</option>
                    <option value="research">Research</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
                {rows.length > 1 && (
                  <button type="button" onClick={() => setRows((rs) => rs.filter((r) => r.key !== row.key))} className="text-left text-xs font-semibold text-red-600 lg:col-span-6">
                    Remove this tool
                  </button>
                )}
              </div>
            );
          })}
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={addRow} className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-semibold hover:border-emerald-500">
              + Add another tool
            </button>
            <button disabled={loading} className="rounded-full bg-emerald-600 px-6 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
              {loading ? "Auditing…" : `Run free audit (${rows.length} tool${rows.length === 1 ? "" : "s"}, $${totalSpend.toLocaleString()}/mo)`}
            </button>
            {error && <p className="text-sm font-medium text-red-600">{error}</p>}
          </div>
        </form>

        {result && (
          <div id="results" className="mt-12 space-y-4">
            <h2 className="text-2xl font-extrabold">2. Your results</h2>
            <Results result={result} />
            {auditId && (
              <p className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                Shareable report link:{" "}
                <a className="font-semibold text-emerald-700 underline" href={`/audit/${auditId}`}>
                  /audit/{auditId}
                </a>{" "}
                — anyone with the link can view this audit.
              </p>
            )}
            <LeadForm auditId={auditId} />
            <p className="text-sm text-slate-600">
              Next step: act on the high-confidence items first (unused seats and annual billing), then trial any
              downgrade for one month before cancelling the higher tier.
            </p>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-14">
        <h2 className="text-2xl font-extrabold">Frequently asked questions</h2>
        <div className="mt-4 space-y-3">
          {[
            ["Is SoftSpend really free?", "Yes. The audit and per-tool breakdown are free with no email gate. We only ask for an email if you want the full report sent to you."],
            ["Where do the prices come from?", "Each plan price is taken from the vendor's official pricing page and re-checked on 15 Dec 2026. The source for every number is listed in our pricing data document in the public repo."],
            ["Will you tell me to switch tools?", "Only when a like-for-like alternative is materially cheaper for your use case, and always flagged as low confidence until you validate feature fit. Downgrades and unused seats come first."],
            ["What if I'm already on the right plan?", "We say so. A verdict of 'right plan' with $0 savings is a valid — and common — result."],
          ].map(([q, a]) => (
            <details key={q} className="rounded-xl border border-slate-200 bg-white p-4">
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
