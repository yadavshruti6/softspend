import type { AuditResult } from "@/lib/audit";

const VERDICT_LABEL: Record<string, string> = {
  "right-plan": "Right plan",
  "cheaper-plan-same-vendor": "Cheaper plan, same vendor",
  "cheaper-alternative": "Cheaper alternative",
  "credits-or-overage": "Credits / overage",
  "annual-billing": "Annual billing",
  "seat-reduction": "Unused seats",
};

export function Results({ result }: { result: AuditResult }) {
  return (
    <section aria-label="Audit results" className="space-y-4">
      <div className="rounded-2xl bg-emerald-700 p-6 text-white shadow">
        <p className="text-sm font-medium text-emerald-100">Potential savings found</p>
        <p className="mt-1 text-4xl font-extrabold">
          ${result.totalMonthlySavingsUsd.toLocaleString()}/mo
          <span className="ml-2 text-lg font-semibold text-emerald-200">
            (${result.totalAnnualSavingsUsd.toLocaleString()}/year · {result.savingsPercent}% of current spend)
          </span>
        </p>
        <p className="mt-2 text-sm text-emerald-100">
          Current AI spend: ${result.totalCurrentMonthlyUsd.toLocaleString()}/month across {result.verdicts.length} tool
          {result.verdicts.length === 1 ? "" : "s"}.
        </p>
      </div>
      {result.verdicts.map((v, i) => (
        <article key={`${v.toolId}-${i}`} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-bold">{v.toolName} — {v.planName}</h3>
              <p className="text-sm font-medium text-emerald-700">{v.headline}</p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {VERDICT_LABEL[v.verdict]} · {v.confidence} confidence
            </span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{v.reasoning}</p>
          <p className="mt-3 text-sm">
            <span className="text-slate-500">Now:</span> <strong>${v.currentMonthlyUsd.toLocaleString()}/mo</strong>
            {"  →  "}
            <span className="text-slate-500">Recommended:</span> <strong>${v.recommendedMonthlyUsd.toLocaleString()}/mo</strong>
            {v.monthlySavingsUsd > 0 && (
              <span className="ml-2 font-semibold text-emerald-700">
                Save ${v.monthlySavingsUsd.toLocaleString()}/mo (${v.annualSavingsUsd.toLocaleString()}/yr)
              </span>
            )}
          </p>
        </article>
      ))}
      {result.notes.map((note) => (
        <p key={note} className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{note}</p>
      ))}
    </section>
  );
}
