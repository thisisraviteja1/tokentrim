import { NextResponse } from "next/server";
import { INTAKE_SYSTEM_PROMPT, extractJson, parseIntake, toWorkloadLines } from "@/lib/intake";

/**
 * Plain-English intake. Abuse protection (documented in ARCHITECTURE.md):
 * - max input length 2,000 chars
 * - per-IP rate limit: 10 requests / 10 minutes (in-memory; resets on deploy)
 * - hard daily cap INTAKE_DAILY_CAP (default 200 calls/day). At Gemini
 *   Flash-Lite prices a call costs well under $0.001, so the cap keeps
 *   worst-case spend far below the brief's $5/day ceiling. When the cap
 *   is hit the endpoint returns 503 and the UI falls back to the manual
 *   form — the calculator never depends on the LLM.
 */
const MAX_CHARS = 2000;
const hits = new Map<string, number[]>();
let dayKey = "";
let dayCount = 0;

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 10;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) return NextResponse.json({ error: "Too many requests — use the manual form." }, { status: 429 });

  const today = new Date().toISOString().slice(0, 10);
  if (today !== dayKey) { dayKey = today; dayCount = 0; }
  const cap = Number(process.env.INTAKE_DAILY_CAP ?? 200);
  if (dayCount >= cap) return NextResponse.json({ error: "Daily AI intake cap reached — manual form still works." }, { status: 503 });

  let description = "";
  try {
    description = String(((await req.json()) as { description?: unknown }).description ?? "");
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
  if (description.trim().length < 10) return NextResponse.json({ error: "Describe your workload in a sentence or two." }, { status: 400 });
  if (description.length > MAX_CHARS) return NextResponse.json({ error: `Keep it under ${MAX_CHARS} characters.` }, { status: 400 });

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "AI intake not configured." }, { status: 503 });

  const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash-lite";
  dayCount += 1;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts: [{ text: description }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0, maxOutputTokens: 1200 },
        }),
      },
    );
    if (!res.ok) throw new Error(`Gemini ${res.status}`);
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    const parsed = parseIntake(extractJson(text));
    if (!parsed) throw new Error("Schema validation failed");
    return NextResponse.json({ lines: toWorkloadLines(parsed) });
  } catch {
    return NextResponse.json({ error: "AI intake failed — manual form still works." }, { status: 502 });
  }
}
