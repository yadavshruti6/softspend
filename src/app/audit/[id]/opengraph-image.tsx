import { ImageResponse } from "next/og";
import { getAudit } from "@/lib/store";

export const dynamic = "force-dynamic";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "SoftSpend by Meterline — LLM API savings report";

export default async function OpengraphImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const audit = await getAudit(id);
  const monthly = audit?.result.totalMonthlySavingsUsd;
  const annual = audit?.result.totalAnnualSavingsUsd;
  const current = audit?.result.totalCurrentMonthlyUsd;
  const optimised = audit?.result.totalOptimisedMonthlyUsd;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "64px",
          backgroundColor: "#065f46",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, fontWeight: 700, opacity: 0.85 }}>SoftSpend by Meterline</div>
        {monthly !== undefined ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 92, fontWeight: 800, marginTop: 24, lineHeight: 1.05 }}>
              {`Save $${monthly.toLocaleString()}/month`}
            </div>
            <div style={{ fontSize: 44, marginTop: 16, opacity: 0.92 }}>
              {`$${annual!.toLocaleString()}/year in LLM API costs`}
            </div>
            <div style={{ fontSize: 34, marginTop: 28, opacity: 0.8 }}>
              {`$${current!.toLocaleString()}/mo to $${optimised!.toLocaleString()}/mo with the right models, routing, caching and batch pricing`}
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 72, fontWeight: 800, marginTop: 24, lineHeight: 1.1 }}>
            How much is your LLM bill overpaying?
          </div>
        )}
      </div>
    ),
    size,
  );
}
