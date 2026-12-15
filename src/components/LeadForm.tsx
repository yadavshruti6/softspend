"use client";
import { useState } from "react";

export function LeadForm({ auditId }: { auditId?: string | null }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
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
        body: JSON.stringify({ email, company, auditId: auditId ?? undefined, website }),
      });
      const data = (await res.json()) as { error?: string; emailStatus?: string };
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setStatus("done");
      setMessage(
        data.emailStatus === "sent"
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
      <h3 className="font-bold">Get the full report by email</h3>
      <p className="mt-1 text-sm text-slate-600">
        Your results above are free and ungated. Leave a work email and we&apos;ll send the full report with next steps.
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
      </div>
      {/* Honeypot — hidden from humans, bots fill it in. */}
      <input aria-hidden="true" tabIndex={-1} autoComplete="off" className="hidden" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website" />
      {status === "error" && <p className="mt-3 text-sm font-medium text-red-600">{message}</p>}
      <button disabled={status === "sending"} className="mt-4 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
        {status === "sending" ? "Sending…" : "Email me the full report"}
      </button>
    </form>
  );
}
