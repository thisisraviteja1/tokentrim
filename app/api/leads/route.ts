import { NextResponse } from "next/server";
import { z } from "zod";

/**
 * Lead capture.
 *
 * With Supabase + Resend env vars set: inserts into `leads` (see
 * ARCHITECTURE.md for the table) and emails the report link.
 * Without them (local/demo): validates and accepts, storing nothing —
 * the UI still works end to end and the share link carries the report.
 * Rate limit: 5 submissions / 10 minutes per IP.
 */
const leadSchema = z.object({
  email: z.string().email().max(254),
  company: z.string().max(120).optional().default(""),
  role: z.string().max(80).optional().default(""),
  monthlySpendBand: z.enum(["under-$200", "$200-$1k", "$1k-$5k", "$5k+"]),
  savingsPerMonth: z.number().min(0).max(10_000_000),
  reportSlug: z.string().min(1).max(8000),
});

const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (recent.length > 5) return NextResponse.json({ error: "Too many submissions." }, { status: 429 });

  const parsed = leadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid lead." }, { status: 400 });
  const lead = parsed.data;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const reportUrl = `${siteUrl}/report/${lead.reportSlug}`;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (supabaseUrl && serviceKey) {
    const res = await fetch(`${supabaseUrl}/rest/v1/leads`, {
      method: "POST",
      headers: {
        apikey: serviceKey,
        authorization: `Bearer ${serviceKey}`,
        "content-type": "application/json",
        prefer: "return=minimal",
      },
      body: JSON.stringify({
        email: lead.email,
        company: lead.company || null,
        role: lead.role || null,
        monthly_spend_band: lead.monthlySpendBand,
        savings_per_month: lead.savingsPerMonth,
        report_slug: lead.reportSlug,
      }),
    });
    if (!res.ok) return NextResponse.json({ error: "Storage failed." }, { status: 502 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && process.env.LEAD_FROM_EMAIL) {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${resendKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.LEAD_FROM_EMAIL,
        to: lead.email,
        subject: "Your TokenTrim savings report",
        text: `Your report: ${reportUrl}\n\nEstimated saving: $${lead.savingsPerMonth}/month. Prices checked 2026-12-15 against each provider's official page.`,
      }),
    }).catch(() => undefined); // Email failure must not lose the lead.
  }

  return NextResponse.json({ ok: true, reportUrl, stored: Boolean(supabaseUrl && serviceKey) });
}
