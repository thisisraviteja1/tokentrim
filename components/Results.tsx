"use client";
import { useState } from "react";
import { fmtUSD, type Report } from "@/lib/engine";
import { encodeReport } from "@/lib/report-link";

const LEVER_LABELS: [keyof Report["levers"], string][] = [
  ["downgrade", "Model downgrade"],
  ["routing", "Routing easy requests"],
  ["caching", "Prompt caching"],
  ["batch", "Batch pricing"],
];

export default function Results({ report }: { report: Report }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [leadState, setLeadState] = useState<"idle" | "sending" | "saved" | "error">("idle");
  const [copied, setCopied] = useState(false);
  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/report/${encodeReport(report.lines.map((r) => r.line))}`
    : "";
  const maxLever = Math.max(1, ...LEVER_LABELS.map(([k]) => report.levers[k]));

  async function saveLead(e: React.FormEvent) {
    e.preventDefault();
    setLeadState("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email, company,
          monthlySpendBand: report.currentMonthlyCost > 5000 ? "$5k+" : report.currentMonthlyCost > 1000 ? "$1k-$5k" : report.currentMonthlyCost > 200 ? "$200-$1k" : "under-$200",
          savingsPerMonth: Math.round(report.savingsPerMonth),
          reportSlug: encodeReport(report.lines.map((r) => r.line)),
        }),
      });
      setLeadState(res.ok ? "saved" : "error");
    } catch {
      setLeadState("error");
    }
  }

  return (
    <section aria-label="Your savings report" className="mt-10" aria-live="polite">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">You spend today</p>
          <p className="mt-1 text-3xl font-extrabold">{fmtUSD(report.currentMonthlyCost)}<span className="text-sm font-medium text-stone-600">/mo</span></p>
        </div>
        <div className="rounded-2xl bg-emerald-700 p-5 text-white shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-100">Optimised</p>
          <p className="mt-1 text-3xl font-extrabold">{fmtUSD(report.optimisedMonthlyCost)}<span className="text-sm font-medium text-emerald-100">/mo</span></p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">Annual savings</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-700">{fmtUSD(report.annualSavings)}</p>
        </div>
      </div>

      {report.verdict === "already-efficient" && (
        <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm ring-1 ring-amber-200">
          Honestly? Your setup is already efficient — we found under $50/month of savings and we won&apos;t invent more.
          Leave your email below and we&apos;ll tell you when prices drop for your stack.
        </p>
      )}
      {report.verdict === "high-savings" && (
        <p className="mt-4 rounded-xl bg-emerald-50 p-4 text-sm ring-1 ring-emerald-200">
          You&apos;re leaving over {fmtUSD(report.savingsPerMonth)}/month on the table. Meterline&apos;s committed-capacity
          pricing would take a further 20% off the optimised bill — down to {fmtUSD(report.withMeterlineMonthlyCost)}/month.
          Save your report below and we&apos;ll offer you a call.
        </p>
      )}

      <h2 className="mt-8 text-lg font-bold">Where the saving comes from</h2>
      <div className="mt-3 space-y-2">
        {LEVER_LABELS.map(([key, label]) => (
          <div key={key} className="flex items-center gap-3 text-sm">
            <span className="w-44 shrink-0">{label}</span>
            <div className="h-4 flex-1 rounded bg-stone-200" role="img" aria-label={`${label}: ${fmtUSD(report.levers[key])} per month`}>
              <div className="h-4 rounded bg-emerald-600" style={{ width: `${(report.levers[key] / maxLever) * 100}%` }} />
            </div>
            <span className="w-24 text-right font-semibold">{fmtUSD(report.levers[key])}/mo</span>
          </div>
        ))}
        <p className="text-xs text-stone-600">Levers are applied in order — downgrade, routing, caching, batch — each on the bill that remains, so nothing is counted twice. Meterline&apos;s extra 20% committed-capacity discount ({fmtUSD(report.levers.committedCapacity)}/mo) is excluded from the headline.</p>
      </div>

      <h2 className="mt-8 text-lg font-bold">Per workload line</h2>
      <div className="mt-3 space-y-4">
        {report.lines.map((r) => (
          <article key={r.line.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
            <h3 className="font-bold">{r.line.label}</h3>
            <p className="mt-1 text-sm text-stone-600">
              {r.currentModel.name} ({fmtUSD(r.currentMonthlyCost)}/mo) → {r.recommendedModel.name} ({fmtUSD(r.optimisedMonthlyCost)}/mo) · saves {fmtUSD(r.savingsPerMonth)}/mo
            </p>
            <p className="mt-1 text-sm">{r.reason}</p>
            <table className="mt-3 w-full text-left text-sm">
              <caption className="sr-only">Top 3 model options for {r.line.label}, cheapest first, with monthly cost and trade-off</caption>
              <thead><tr className="text-xs uppercase text-stone-600"><th scope="col" className="py-1">Option</th><th scope="col">Tier</th><th scope="col">Cost/mo</th><th scope="col">Trade-off</th></tr></thead>
              <tbody>
                {r.topOptions.map((o) => (
                  <tr key={o.model.id} className="border-t border-stone-100">
                    <td className="py-1 font-medium">{o.model.name}</td><td>{o.tier}/3</td><td>{fmtUSD(o.monthlyCost)}</td><td className="text-stone-600">{o.tradeOff}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <form onSubmit={saveLead} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
          <h3 className="font-bold">{report.verdict === "already-efficient" ? "Price-drop alerts for your stack" : "Save this report"}</h3>
          <p className="mt-1 text-sm text-stone-600">We email you the report link. No spam, no login.</p>
          <label className="mt-3" htmlFor="lead-email">Email</label>
          <input id="lead-email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" />
          <label className="mt-3" htmlFor="lead-company">Company (optional)</label>
          <input id="lead-company" name="company" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
          <button type="submit" className="mt-4 w-full rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white disabled:opacity-50" disabled={leadState === "sending" || leadState === "saved"}>
            {leadState === "saved" ? "Saved — check your inbox" : leadState === "sending" ? "Saving…" : "Email me this report"}
          </button>
          {leadState === "error" && <p className="mt-2 text-sm text-red-700" role="alert">Couldn&apos;t save just now — copy the share link instead.</p>}
        </form>
        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
          <h3 className="font-bold">Share this report</h3>
          <p className="mt-1 text-sm text-stone-600">Public link with a rich preview. Your email and company are never in it.</p>
          <input readOnly value={shareUrl} aria-label="Shareable report URL" className="mt-3" onFocus={(e) => e.target.select()} />
          <button type="button" className="mt-4 w-full rounded-lg bg-stone-900 px-4 py-2 font-semibold text-white" onClick={async () => { await navigator.clipboard.writeText(shareUrl); setCopied(true); }}>
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      </div>
    </section>
  );
}
