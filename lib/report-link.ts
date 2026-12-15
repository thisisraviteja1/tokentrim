import type { WorkloadLine } from "./engine";

/**
 * Shareable report links.
 *
 * Demo mode (no Supabase configured): the workload itself is encoded into
 * the URL slug (base64url JSON), so the link works with zero backend and
 * contains no email/company data by construction. With Supabase
 * configured, /api/leads stores the report and returns a short id; the
 * report page resolves either form. See ARCHITECTURE.md.
 */
export function encodeReport(lines: WorkloadLine[]): string {
  const json = JSON.stringify(lines);
  const b64 = typeof window === "undefined"
    ? Buffer.from(json, "utf8").toString("base64url")
    : btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return b64;
}

export function decodeReport(id: string): WorkloadLine[] | null {
  try {
    const json = Buffer.from(id, "base64url").toString("utf8");
    const parsed = JSON.parse(json) as WorkloadLine[];
    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 12) return null;
    return parsed;
  } catch {
    return null;
  }
}
