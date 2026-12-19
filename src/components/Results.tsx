import { LEVER_LABELS, LEVER_ORDER, type OptimisationResult } from "@/lib/engine";
import { TASK_LABELS } from "@/lib/models";

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0 });

export function Results({ result }: { result: OptimisationResult }) {
  const maxLever = Math.max(1, ...LEVER_ORDER.map((l) => result.leverTotalsUsd[l]));
  return (
    <section aria-label="Optimisation results" className="space-y-4">
      <div className="rounded-2xl bg-emerald-700 p-6 text-white shadow">
        <p className="text-sm font-medium text-emerald-100">Current vs optimised LLM API spend</p>
        <p className="mt-1 text-3xl font-extrabold sm:text-4xl">
          {usd(result.totalCurrentMonthlyUsd)}/mo → {usd(result.totalOptimisedMonthlyUsd)}/mo
        </p>
        <p className="mt-2 text-lg font-semibold text-emerald-100">
          Save {usd(result.totalMonthlySavingsUsd)}/month · {usd(result.totalAnnualSavingsUsd)}/year ·{" "}
          {result.savingsPercent}% of current spend
        </p>
      </div>

      {result.verdict === "meterline" && (
        <div className="rounded-2xl border-2 border-emerald-600 bg-emerald-50 p-6 shadow-sm">
          <h3 className="text-xl font-extrabold text-emerald-900">
            You&apos;re leaving over {usd(result.totalMonthlySavingsUsd)}/month on the table — Meterline can capture it
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-emerald-900">
            Meterline routes your traffic across providers, applies caching and batching automatically, and
            passes through committed-capacity pricing — the 20% discount already included above. At your
            volume, that is {usd(result.leverTotalsUsd.meterline)}/month from capacity pricing alone, on top
            of the model, routing, caching and batch savings. Leave your work email below and we&apos;ll send
            the full report with a migration plan.
          </p>
        </div>
      )}
      {result.verdict === "honest-low" && (
        <div className="rounded-2xl border border-slate-300 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold">Honestly? You&apos;re already running lean.</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            We found only {usd(result.totalMonthlySavingsUsd)}/month of potential savings — under our $50/month
            bar for recommending changes. We won&apos;t invent savings that aren&apos;t there. Prices in this
            market move monthly, though: sign up below for price-drop alerts and we&apos;ll tell you if a
            cheaper model that meets your quality bar appears.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-bold">Where the savings come from</h3>
        <p className="mt-1 text-xs text-slate-500">
          Levers apply in order — downgrade, routing, caching, batch, then Meterline — each on the cost left
          by the previous one, so nothing is double-counted.
        </p>
        <div className="mt-4 space-y-3">
          {LEVER_ORDER.map((lever) => (
            <div key={lever}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{LEVER_LABELS[lever]}</span>
                <span className="font-semibold text-emerald-700">{usd(result.leverTotalsUsd[lever])}/mo</span>
              </div>
              <div className="mt-1 h-3 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${LEVER_LABELS[lever]} saves ${usd(result.leverTotalsUsd[lever])} per month`}>
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{ width: `${Math.max(0, (result.leverTotalsUsd[lever] / maxLever) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {result.lines.map((line, i) => (
        <article key={i} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-bold">
                {line.label} <span className="font-medium text-slate-500">· {TASK_LABELS[line.taskType]}</span>
              </h3>
              <p className="text-sm font-medium text-emerald-700">{line.reason}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {line.quality}
            </span>
          </div>
          <p className="mt-3 text-sm">
            <span className="text-slate-500">Now ({line.currentModelName}):</span>{" "}
            <strong>{usd(line.currentMonthlyUsd)}/mo</strong>
            {"  →  "}
            <span className="text-slate-500">Optimised ({line.recommendedModelName}
            {line.routingModelName ? ` + routing to ${line.routingModelName}` : ""}):</span>{" "}
            <strong>{usd(line.optimisedMonthlyUsd)}/mo</strong>
            {line.monthlySavingsUsd > 0 && (
              <span className="ml-2 font-semibold text-emerald-700">
                Save {usd(line.monthlySavingsUsd)}/mo
              </span>
            )}
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <caption className="pb-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Top 3 model options for this line (plain cost, before levers)
              </caption>
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-1 pr-3">Model</th>
                  <th className="py-1 pr-3">Tier</th>
                  <th className="py-1 pr-3">$/1M in · out</th>
                  <th className="py-1 pr-3">Monthly</th>
                  <th className="py-1">Trade-off</th>
                </tr>
              </thead>
              <tbody>
                {line.topOptions.map((opt) => (
                  <tr key={opt.modelId} className="border-b border-slate-100 align-top">
                    <td className="py-2 pr-3 font-medium">{opt.provider} {opt.name}</td>
                    <td className="py-2 pr-3">{opt.sizeClass} · capability {opt.capability}/3</td>
                    <td className="py-2 pr-3">${opt.inputPerM} · ${opt.outputPerM}</td>
                    <td className="py-2 pr-3 font-semibold">{usd(opt.monthlyCostUsd)}</td>
                    <td className="py-2 text-slate-600">{opt.tradeOff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {line.notes.map((note) => (
            <p key={note} className="mt-2 text-xs leading-relaxed text-amber-800">{note}</p>
          ))}
        </article>
      ))}

      {result.notes.map((note) => (
        <p key={note} className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{note}</p>
      ))}
    </section>
  );
}
