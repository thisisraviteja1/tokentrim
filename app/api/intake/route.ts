import { NextResponse } from "next/server";
import { INTAKE_SYSTEM_PROMPT, extractJson, parseIntake, toWorkloadLines } from "@/lib/intake";

/**
 * Plain-English intake. Abuse protection (documented in ARCHITECTURE.md):
 * - max input length 2,000 chars
 * - per-IP rate limit: 10 requests / 10 minutes (in-memory; resets on deploy)
 * - hard daily cap INTAKE_DAILY_CAP (default 200 calls/day). At Gemini
 *   Flash-Lite prices a call costs at most ~$0.002, so the cap keeps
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
          // 4096, not 1200: Gemini 3.x models spend part of this budget on
          // thinking tokens, and two-line inputs ("GPT-4-class" + a nightly
          // job) were cut off mid-JSON. Worst case 4096 x $0.40/1M x 200
          // calls/day is about $0.33/day, still far under the $5 ceiling.
          generationConfig: { responseMimeType: "application/json", temperature: 0, maxOutputTokens: 4096 },
        }),
      },
    );
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = (await res.json()) as {
      candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
    };
    const candidate = data.candidates?.[0];
    const text = candidate?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    const parsed = parseIntake(extractJson(text));
    // finishReason tells a truncated reply (MAX_TOKENS) apart from a
    // complete reply that failed the schema (STOP).
    if (!parsed) throw new Error(`Schema validation failed (finishReason=${candidate?.finishReason ?? "none"})`);
    return NextResponse.json({ lines: toWorkloadLines(parsed) });
  } catch (err) {
    // Log the reason only, never the user's description, so failures are
    // diagnosable in Vercel logs. The client still gets a generic message.
    console.error("intake failed:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "AI intake failed — manual form still works." }, { status: 502 });
  }
}
