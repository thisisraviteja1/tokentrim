"use client";
import { useEffect, useMemo, useState } from "react";
import { analyse, type WorkloadLine } from "@/lib/engine";
import { MODELS, TASK_LABELS, type QualityRequirement, type TaskType } from "@/lib/pricing";
import Results from "@/components/Results";

const STORAGE_KEY = "tokentrim-workload-v1";

const blankLine = (i: number): WorkloadLine => ({
  id: `line-${Date.now()}-${i}`,
  label: i === 0 ? "Support bot" : `Workload ${i + 1}`,
  modelId: "gpt-5.5",
  requestsPerMonth: 40_000,
  avgInputTokens: 1_200,
  avgOutputTokens: 350,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
});

export default function Home() {
  const [lines, setLines] = useState<WorkloadLine[]>([blankLine(0)]);
  const [inferred, setInferred] = useState<Record<string, string[]>>({});
  const [description, setDescription] = useState("");
  const [intakeState, setIntakeState] = useState<"idle" | "loading" | "done" | "fallback">("idle");
  const [intakeMessage, setIntakeMessage] = useState("");
  const [showResults, setShowResults] = useState(false);

  // Persist form state across reloads (brief requirement).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setLines(JSON.parse(saved) as WorkloadLine[]);
    } catch { /* corrupted storage: start fresh */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch { /* private mode */ }
  }, [lines]);

  const report = useMemo(() => analyse(lines), [lines]);
  const update = (id: string, patch: Partial<WorkloadLine>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  async function runIntake() {
    setIntakeState("loading");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = (await res.json()) as { lines?: (WorkloadLine & { inferredFields: string[] })[]; error?: string };
      if (!res.ok || !data.lines) throw new Error(data.error ?? "Intake failed");
      setLines(data.lines);
      setInferred(Object.fromEntries(data.lines.map((l) => [l.id, l.inferredFields])));
      setIntakeState("done");
      setIntakeMessage("Extracted below — check the highlighted guesses, edit anything wrong, then calculate.");
    } catch {
      setIntakeState("fallback");
      setIntakeMessage("AI intake is unavailable right now, so nothing was changed. Fill the form manually — the calculator works fully without AI.");
    }
  }

  const num = (v: string) => Math.max(0, Number(v.replace(/[^0-9.]/g, "")) || 0);
  const badge = (lineId: string, field: string) =>
    inferred[lineId]?.includes(field) ? <span className="ml-1 rounded bg-amber-100 px-1 text-xs font-bold text-amber-800">AI guess</span> : null;

  return (
    <>
      <section className="py-6 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Your LLM bill is lying to you.</h1>
        <p className="mx-auto mt-3 max-w-2xl text-stone-600">
          Most teams send every request to a frontier model and never revisit the choice. Describe your workload and
          see, in seconds, what it should cost — with every price traced to the provider&apos;s own page.
        </p>
      </section>

      <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200" aria-label="Plain-English intake">
        <label htmlFor="description">Describe your workload in plain English</label>
        <textarea
          id="description" rows={3} maxLength={2000} value={description}
          aria-describedby="description-hint"
          onChange={(e) => setDescription(e.target.value)}
          placeholder="We run a support bot on a GPT-4-class model, about 40k chats a month with a long system prompt, and a nightly job that tags 200k tickets."
        />
        <p id="description-hint" className="mt-1 text-xs text-stone-600">{description.length}/2000 characters. AI fills the form below; you review every guess before calculating.</p>
        <button type="button" onClick={runIntake} disabled={intakeState === "loading" || description.trim().length < 10}
          className="mt-3 rounded-lg bg-stone-900 px-4 py-2 font-semibold text-white disabled:opacity-50">
          {intakeState === "loading" ? "Reading…" : "Fill the form for me"}
        </button>
        {intakeMessage && <p className="mt-2 text-sm text-stone-600" role="status">{intakeMessage}</p>}
      </section>

      <section className="mt-6 space-y-4" aria-label="Workload lines">
        {lines.map((line, i) => (
          <fieldset key={line.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-stone-200">
            <legend className="px-1 font-bold">Workload line {i + 1}</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><label htmlFor={`${line.id}-label`}>Name{badge(line.id, "label")}</label>
                <input id={`${line.id}-label`} value={line.label} onChange={(e) => update(line.id, { label: e.target.value })} /></div>
              <div><label htmlFor={`${line.id}-model`}>Current model{badge(line.id, "modelId")}</label>
                <select id={`${line.id}-model`} value={line.modelId} onChange={(e) => update(line.id, { modelId: e.target.value })}>
                  {MODELS.map((m) => <option key={m.id} value={m.id}>{m.provider} — {m.name}</option>)}
                </select></div>
              <div><label htmlFor={`${line.id}-task`}>Task type{badge(line.id, "taskType")}</label>
                <select id={`${line.id}-task`} value={line.taskType} onChange={(e) => update(line.id, { taskType: e.target.value as TaskType })}>
                  {Object.entries(TASK_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select></div>
              <div><label htmlFor={`${line.id}-req`}>Requests / month{badge(line.id, "requestsPerMonth")}</label>
                <input id={`${line.id}-req`} inputMode="numeric" value={line.requestsPerMonth} onChange={(e) => update(line.id, { requestsPerMonth: num(e.target.value) })} /></div>
              <div><label htmlFor={`${line.id}-in`}>Avg input tokens{badge(line.id, "avgInputTokens")}</label>
                <input id={`${line.id}-in`} inputMode="numeric" value={line.avgInputTokens} onChange={(e) => update(line.id, { avgInputTokens: num(e.target.value) })} /></div>
              <div><label htmlFor={`${line.id}-out`}>Avg output tokens{badge(line.id, "avgOutputTokens")}</label>
                <input id={`${line.id}-out`} inputMode="numeric" value={line.avgOutputTokens} onChange={(e) => update(line.id, { avgOutputTokens: num(e.target.value) })} /></div>
              <div><label htmlFor={`${line.id}-quality`}>Quality requirement{badge(line.id, "quality")}</label>
                <select id={`${line.id}-quality`} value={line.quality} onChange={(e) => update(line.id, { quality: e.target.value as QualityRequirement })}>
                  <option value="frontier">Must stay frontier</option>
                  <option value="good-enough">Good enough is fine</option>
                  <option value="cheapest">Cheapest that works</option>
                </select></div>
              <div><label htmlFor={`${line.id}-prefix`}>Repeated prefix % of input{badge(line.id, "repeatedPrefixShare")}</label>
                <input id={`${line.id}-prefix`} inputMode="numeric" value={Math.round(line.repeatedPrefixShare * 100)} onChange={(e) => update(line.id, { repeatedPrefixShare: Math.min(100, num(e.target.value)) / 100 })} /></div>
              <div><label htmlFor={`${line.id}-batch`}>Can wait 24h % of requests{badge(line.id, "batchableShare")}</label>
                <input id={`${line.id}-batch`} inputMode="numeric" value={Math.round(line.batchableShare * 100)} onChange={(e) => update(line.id, { batchableShare: Math.min(100, num(e.target.value)) / 100 })} /></div>
            </div>
            {lines.length > 1 && (
              <button type="button" className="mt-3 rounded-lg px-3 py-2 text-sm font-medium text-red-700 ring-1 ring-red-200" onClick={() => setLines((ls) => ls.filter((l) => l.id !== line.id))}>
                Remove this line
              </button>
            )}
          </fieldset>
        ))}
        <div className="flex flex-wrap gap-3">
          <button type="button" className="rounded-lg bg-white px-4 py-2 font-semibold ring-1 ring-stone-300" onClick={() => setLines((ls) => [...ls, blankLine(ls.length)])}>
            + Add another workload line
          </button>
          <button type="button" className="rounded-lg bg-emerald-700 px-6 py-2 font-bold text-white" onClick={() => setShowResults(true)}>
            Calculate my savings
          </button>
        </div>
      </section>

      {showResults && <Results report={report} />}
    </>
  );
}
