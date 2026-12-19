"use client";
import { useState } from "react";

export function LeadForm({
  auditId,
  variant = "report",
}: {
  auditId?: string | null;
  variant?: "report" | "price-drop";
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company,
          role,
          spendBand: spendBand || undefined,
          auditId: auditId ?? undefined,
          website,
        }),
      });
      const data = (await res.json()) as { error?: string; emailStatus?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setStatus("done");
      setMessage(
        variant === "price-drop"
          ? "Done — we'll email you when a cheaper model that meets your quality bar appears."
          : data.emailStatus === "sent"
            ? "Done — your full report link is on its way to your inbox."
            : "Done — we've saved your request and will email your full report shortly.",
      );
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (status === "done") return <p className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">{message}</p>;
  return (
    <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="font-bold">
        {variant === "price-drop" ? "Get price-drop alerts" : "Get the full report by email"}
      </h3>
      <p className="mt-1 text-sm text-slate-600">
        {variant === "price-drop"
          ? "Your results above are free and ungated. Leave a work email and we'll alert you when model prices drop or a cheaper option clears your quality bar."
          : "Your results above are free and ungated. Leave a work email and we'll send the full report with next steps."}
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="lead-email">Work email</label>
          <input id="lead-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@startup.com" />
        </div>
        <div>
          <label htmlFor="lead-company">Company (optional)</label>
          <input id="lead-company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme Inc" />
        </div>
        <div>
          <label htmlFor="lead-role">Your role (optional)</label>
          <input id="lead-role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. CTO, Eng lead, Founder" />
        </div>
        <div>
          <label htmlFor="lead-spend">Monthly LLM spend</label>
          <select id="lead-spend" value={spendBand} onChange={(e) => setSpendBand(e.target.value)}>
            <option value="">Select a band (optional)</option>
            <option value="under-500">Under $500/mo</option>
            <option value="500-2000">$500–$2,000/mo</option>
            <option value="2000-10000">$2,000–$10,000/mo</option>
            <option value="10000-50000">$10,000–$50,000/mo</option>
            <option value="over-50000">Over $50,000/mo</option>
            <option value="not-sure">Not sure</option>
          </select>
        </div>
      </div>
      {/* Honeypot — hidden from humans, bots fill it in. */}
      <input aria-hidden="true" tabIndex={-1} autoComplete="off" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website" />
      {status === "error" && <p className="mt-3 text-sm font-medium text-red-600">{message}</p>}
      <button disabled={status === "sending"} className="mt-4 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
        {status === "sending" ? "Sending…" : variant === "price-drop" ? "Alert me on price drops" : "Email me the full report"}
      </button>
    </form>
  );
}
