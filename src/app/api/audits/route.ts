import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { optimiseAll, validateLine, type WorkloadLine } from "@/lib/engine";
import { saveAudit } from "@/lib/store";

export async function POST(request: Request) {
  let body: { inputs?: WorkloadLine[] };
  try {
    body = (await request.json()) as { inputs?: WorkloadLine[] };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  const inputs = body.inputs;
  if (!Array.isArray(inputs) || inputs.length === 0 || inputs.length > 20) {
    return NextResponse.json({ error: "Provide between 1 and 20 workload lines." }, { status: 400 });
  }
  const errors = inputs.flatMap(validateLine);
  if (errors.length) return NextResponse.json({ error: errors.join(" ") }, { status: 400 });

  const result = optimiseAll(inputs);
  const id = randomUUID().slice(0, 8) + "-" + randomUUID().slice(0, 4);
  try {
    // Only workload inputs + result are stored — no email/company — so the
    // shareable /audit/<id> URL never leaks lead details.
    await saveAudit({ id, createdAt: new Date().toISOString(), inputs, result });
  } catch {
    return NextResponse.json({ id: null, result, warning: "Result computed but could not be stored." });
  }
  return NextResponse.json({ id, result });
}
