import { ImageResponse } from "next/og";
import { analyse, fmtUSD } from "@/lib/engine";
import { decodeReport } from "@/lib/report-link";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "TokenTrim savings report";

export default async function OgImage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lines = decodeReport(id);
  const report = lines ? analyse(lines) : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 64, background: "#064e3b", color: "white", fontFamily: "sans-serif" }}>
        <div style={{ fontSize: 36, opacity: 0.85 }}>TokenTrim — LLM cost optimizer</div>
        <div style={{ fontSize: 84, fontWeight: 800, marginTop: 24 }}>
          {report ? `Save ${fmtUSD(report.savingsPerMonth)}/month` : "What should your LLM bill be?"}
        </div>
        <div style={{ fontSize: 36, marginTop: 16, opacity: 0.9 }}>
          {report ? `${fmtUSD(report.currentMonthlyCost)}/mo today → ${fmtUSD(report.optimisedMonthlyCost)}/mo optimised` : "Free. No login. Prices traced to official pages."}
        </div>
      </div>
    ),
    size,
  );
}
