import { promises as fs } from "node:fs";
import path from "node:path";
import type { OptimisationResult, WorkloadLine } from "./engine";

/**
 * Storage adapter.
 * Production: Supabase (PostgREST) when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY
 * are set — see supabase/schema.sql for the tables.
 * Dev fallback: JSON files under .data/ (works locally; NOT durable on
 * serverless hosts, which is why production needs the Supabase keys).
 */
export interface StoredAudit {
  id: string;
  createdAt: string;
  inputs: WorkloadLine[];
  result: OptimisationResult;
}
export interface StoredLead {
  id: string;
  createdAt: string;
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
  auditId?: string;
  emailStatus: "sent" | "skipped-no-key" | "failed";
}

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const usingSupabase = Boolean(supabaseUrl && supabaseKey);

async function supabaseInsert(table: string, row: Record<string, unknown>): Promise<void> {
  const res = await fetch(`${supabaseUrl}/rest/v1/${table}`, {
    method: "POST",
    headers: {
      apikey: supabaseKey!,
      Authorization: `Bearer ${supabaseKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase insert into ${table} failed: ${res.status}`);
}
async function supabaseSelectOne(table: string, id: string): Promise<Record<string, unknown> | null> {
  const res = await fetch(`${supabaseUrl}/rest/v1/${table}?id=eq.${encodeURIComponent(id)}&select=*`, {
    headers: { apikey: supabaseKey!, Authorization: `Bearer ${supabaseKey}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const rows = (await res.json()) as Record<string, unknown>[];
  return rows[0] ?? null;
}

const dataDir = path.join(process.cwd(), ".data");
async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(path.join(dataDir, file), "utf8")) as T;
  } catch {
    return fallback;
  }
}
async function appendJson(file: string, item: unknown): Promise<void> {
  await fs.mkdir(dataDir, { recursive: true });
  const items = await readJson<unknown[]>(file, []);
  items.push(item);
  await fs.writeFile(path.join(dataDir, file), JSON.stringify(items, null, 2));
}

export async function saveAudit(audit: StoredAudit): Promise<void> {
  if (usingSupabase) {
    await supabaseInsert("audits", {
      id: audit.id,
      created_at: audit.createdAt,
      inputs: audit.inputs,
      result: audit.result,
    });
  } else {
    await appendJson("audits.json", audit);
  }
}

export async function getAudit(id: string): Promise<StoredAudit | null> {
  if (!/^[a-z0-9-]{6,64}$/i.test(id)) return null;
  if (usingSupabase) {
    const row = await supabaseSelectOne("audits", id);
    if (!row) return null;
    return {
      id: String(row.id),
      createdAt: String(row.created_at),
      inputs: row.inputs as WorkloadLine[],
      result: row.result as OptimisationResult,
    };
  }
  const items = await readJson<StoredAudit[]>("audits.json", []);
  return items.find((a) => a.id === id) ?? null;
}

export async function saveLead(lead: StoredLead): Promise<void> {
  if (usingSupabase) {
    await supabaseInsert("leads", {
      id: lead.id,
      created_at: lead.createdAt,
      email: lead.email,
      company: lead.company ?? null,
      role: lead.role ?? null,
      spend_band: lead.spendBand ?? null,
      audit_id: lead.auditId ?? null,
      email_status: lead.emailStatus,
    });
  } else {
    await appendJson("leads.json", lead);
  }
}

/** Confirmation email via Resend when RESEND_API_KEY is set; honest skip otherwise. */
export async function sendConfirmationEmail(
  email: string,
  auditId: string | undefined,
  annualSavingsUsd: number | undefined,
): Promise<StoredLead["emailStatus"]> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return "skipped-no-key";
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const link = auditId ? `${site}/audit/${auditId}` : site;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM ?? "SoftSpend by Meterline <onboarding@resend.dev>",
        to: [email],
        subject: "Your SoftSpend LLM cost report",
        text: `Thanks for using SoftSpend by Meterline.${annualSavingsUsd !== undefined ? ` Your report found up to $${annualSavingsUsd.toLocaleString()}/year in potential LLM API savings.` : ""}\n\nView your shareable report: ${link}\n\n— SoftSpend by Meterline`,
      }),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
