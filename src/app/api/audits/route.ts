import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { auditAll, validateInput, type SpendInput } from "@/lib/audit";
import { saveAudit } from "@/lib/store";

export async function POST(request: Request) {
  let body: { inputs?: SpendInput[] };
  try {
    body = (await request.json()) as { inputs?: SpendInput[] };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const inputs = body.inputs;
  if (!Array.isArray(inputs) || inputs.length === 0 || inputs.length > 20) {
    return NextResponse.json({ error: "Provide between 1 and 20 tools to audit." }, { status: 400 });
  }
  const errors = inputs.flatMap(validateInput);
  if (errors.length) return NextResponse.json({ error: errors.join(" ") }, { status: 400 });

  const result = auditAll(inputs);
  const id = randomUUID().slice(0, 8) + "-" + randomUUID().slice(0, 4);
  try {
    await saveAudit({ id, createdAt: new Date().toISOString(), inputs, result });
  } catch {
    // Audit still returns; shareable link may not persist if storage is down.
    return NextResponse.json({ id: null, result, warning: "Result computed but could not be stored." });
  }
  return NextResponse.json({ id, result });
}
