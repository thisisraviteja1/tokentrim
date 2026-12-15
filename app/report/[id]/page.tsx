import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { analyse, fmtUSD } from "@/lib/engine";
import { decodeReport } from "@/lib/report-link";
import Results from "@/components/Results";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const lines = decodeReport(id);
  if (!lines) return { title: "TokenTrim report" };
  const report = analyse(lines);
  const title = `We're overpaying ${fmtUSD(report.savingsPerMonth)}/month on LLM APIs`;
  const description = `Current ${fmtUSD(report.currentMonthlyCost)}/mo → optimised ${fmtUSD(report.optimisedMonthlyCost)}/mo. Annual saving ${fmtUSD(report.annualSavings)}.`;
  return {
    title, description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lines = decodeReport(id);
  if (!lines) notFound();
  const report = analyse(lines);
  return (
    <>
      <h1 className="text-3xl font-extrabold tracking-tight">Shared TokenTrim report</h1>
      <p className="mt-2 text-stone-600">
        This workload could save <strong>{fmtUSD(report.savingsPerMonth)}/month</strong> ({fmtUSD(report.annualSavings)}/year).
        Email and company details are never part of a shared report.
      </p>
      <Results report={report} />
      <p className="mt-8 text-sm"><Link className="font-semibold text-emerald-700 underline" href="/">Run your own workload →</Link></p>
    </>
  );
}
