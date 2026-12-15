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
  const title = savings !== undefined ? `SoftSpend audit — up to $${savings.toLocaleString()}/year in AI-spend savings` : "SoftSpend audit";
  const description = "A shareable SoftSpend AI-spend audit: per-tool verdicts and potential savings, checked against official vendor list prices.";
  return { title, description, openGraph: { title, description, type: "website", siteName: "SoftSpend" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function AuditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const audit = await getAudit(id);
  if (!audit) notFound();
  return (
    <main className="mx-auto max-w-4xl space-y-4 px-4 py-12">
      <h1 className="text-3xl font-extrabold">Your SoftSpend audit</h1>
      <p className="text-sm text-slate-600">
        Created {new Date(audit.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} ·
        Share this page with anyone who owns the AI budget.
      </p>
      <Results result={audit.result} />
      <LeadForm auditId={audit.id} />
      <p className="text-sm">
        <Link href="/" className="font-semibold text-emerald-700 underline">Run your own free audit →</Link>
      </p>
    </main>
  );
}
