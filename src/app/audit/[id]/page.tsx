import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAudit } from "@/lib/store";
import { Results } from "@/components/Results";
import { LeadForm } from "@/components/LeadForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const audit = await getAudit(id);
  const savings = audit?.result.totalAnnualSavingsUsd;
  const monthly = audit?.result.totalMonthlySavingsUsd;
  const title =
    savings !== undefined
      ? `SoftSpend report — $${monthly!.toLocaleString()}/month ($${savings.toLocaleString()}/year) in LLM API savings`
      : "SoftSpend LLM cost report";
  const description =
    "A shareable SoftSpend by Meterline report: current vs optimised LLM API spend, per-workload breakdown and lever-by-lever savings. No email or company details are shown.";
  return {
    title,
    description,
    openGraph: { title, description, type: "website", siteName: "SoftSpend by Meterline" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function AuditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const audit = await getAudit(id);
  if (!audit) notFound();
  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-12">
      <h1 className="text-3xl font-extrabold">LLM cost optimisation report</h1>
      <p className="text-sm text-slate-600">
        Created {new Date(audit.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} ·
        Share this page with anyone who owns the LLM budget. It contains no email or company details.
      </p>
      <Results result={audit.result} />
      <LeadForm auditId={audit.id} variant={audit.result.verdict === "honest-low" ? "price-drop" : "report"} />
      <p className="text-sm">
        <Link href="/" className="font-semibold text-emerald-700 underline">Optimise your own LLM bill →</Link>
      </p>
    </main>
  );
}
