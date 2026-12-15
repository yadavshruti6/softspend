import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getAudit, saveLead, sendConfirmationEmail } from "@/lib/store";

/** Simple in-memory rate limit: 5 lead submissions per IP per 10 minutes. */
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ error: "Too many requests — please try again in a few minutes." }, { status: 429 });
  }
  let body: { email?: string; company?: string; auditId?: string; website?: string };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  // Honeypot: real users never fill the hidden "website" field.
  if (body.website) return NextResponse.json({ ok: true });
  const email = (body.email ?? "").trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please enter a valid work email." }, { status: 400 });
  }
  const audit = body.auditId ? await getAudit(body.auditId) : null;
  const emailStatus = await sendConfirmationEmail(email, body.auditId, audit?.result.totalAnnualSavingsUsd);
  await saveLead({
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    email,
    company: body.company?.slice(0, 120),
    auditId: body.auditId,
    emailStatus,
  });
  return NextResponse.json({ ok: true, emailStatus });
}
