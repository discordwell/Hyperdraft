// What the last finished run of a measure took, read from the lab's files without playing anything (harness unit HY-b,
// gap 1b): a gate's job is priced by the last run of the same tool for the same game (builder A's estimate and wall
// budget), where before every tool was priced at one flat figure. The timing file is what the tool wrote as it ended done
// (sim progress.ts `Timing`); a run made before timing files has only its progress file, whose fence keeps the quartiles
// of the chunks played whole, and is read from them, said as such. The times are the chunks' own wherever they ran: the
// reading names the machine, and the job scales by that machine's speed.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Progress, Timing } from "@yard/sim";
import { timingPath } from "@yard/sim";

/** A measure's last finished run: its timing, and one line that says where it came from. */
export type LastTiming = {
  readonly timing: Timing;
  /** "timing" when read from the timing file; "progress" when rebuilt from a done progress file's quartiles. */
  readonly from: "timing" | "progress";
  readonly file: string;
  readonly source: string;
};

const num = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

/** A timing file read at the boundary, or null where it is not one. */
export function parseTiming(raw: unknown): Timing | null {
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const c = (o["chunks"] ?? {}) as Record<string, unknown>;
  const p = (o["perChunk"] ?? {}) as Record<string, unknown>;
  if (o["version"] !== 1 || typeof o["tool"] !== "string" || typeof o["game"] !== "string" || typeof o["at"] !== "string") return null;
  if (!num(o["wallSeconds"]) || !num(o["threadSeconds"]) || ![c["total"], c["played"], c["partial"], c["cached"]].every(num)) return null;
  if (![p["mean"], p["q1"], p["median"], p["q3"], p["max"]].every(num) || (c["played"] as number) < 1) return null;
  return {
    version: 1,
    tool: o["tool"],
    game: o["game"],
    at: o["at"],
    machine: typeof o["machine"] === "string" && o["machine"] !== "" ? o["machine"] : "here",
    workers: num(o["workers"]) ? o["workers"] : null,
    wallSeconds: o["wallSeconds"],
    chunks: { total: c["total"] as number, played: c["played"] as number, partial: c["partial"] as number, cached: c["cached"] as number },
    threadSeconds: o["threadSeconds"],
    perChunk: { mean: p["mean"] as number, q1: p["q1"] as number, median: p["median"] as number, q3: p["q3"] as number, max: p["max"] as number },
  };
}

/**
 * A done progress file's timing, from the quartiles its fence keeps: each chunk played whole priced at the midhinge,
 * (q1 + q3) / 2. Null for a run not done or with no fence (fewer than three chunks played whole).
 */
export function timingFromProgress(p: Progress): Timing | null {
  if (p.state !== "done" || p.fence === null || p.fence.basis < 1) return null;
  const mid = (p.fence.q1 + p.fence.q3) / 2;
  return {
    version: 1,
    tool: p.tool,
    game: p.game,
    at: p.updated,
    machine: "here",
    workers: null,
    wallSeconds: (Date.parse(p.updated) - Date.parse(p.started)) / 1000,
    chunks: { total: p.total, played: p.fence.basis, partial: Math.max(0, p.done - p.cached - p.fence.basis), cached: p.cached },
    threadSeconds: mid * p.fence.basis,
    perChunk: { mean: mid, q1: p.fence.q1, median: mid, q3: p.fence.q3, max: p.fence.q3 },
  };
}

const secs = (s: number): string => (s >= 100 ? Math.round(s).toLocaleString("en-US") : s >= 10 ? s.toFixed(0) : s.toFixed(1));

/** One line for a job's bill: what the run was, where it ran, and what a chunk took. */
export function timingLine(t: Timing, from: LastTiming["from"] = "timing"): string {
  const what = t.tool.replace(/^(discover|sim):/, "");
  const where = `${t.machine}${t.workers === null ? "" : `, ${t.workers} workers`}`;
  const chunks = `${t.chunks.total.toLocaleString("en-US")} chunks, ${t.chunks.played.toLocaleString("en-US")} played whole`;
  const each = from === "timing" ? `${secs(t.perChunk.mean)} s a chunk (mean), ${secs(t.perChunk.q3)} s at Q3` : `about ${secs(t.perChunk.mean)} s a chunk (the midhinge of its progress file's quartiles)`;
  return `the ${what} of ${t.at.slice(0, 10)} (${where}): ${chunks}, ${each}, ${secs(t.wallSeconds)} s of wall time`;
}

/**
 * The last finished run of measure `base` (a gate's measure id, the file name of its result: `census`, `pool-seen`,
 * `growth`, `boss`, `strength`, `strength-tiers`, `player-cause`) in `lab` (a game's `runs/<game>/lab`), or null where
 * no run finished with a chunk played whole.
 */
export function lastTiming(lab: string, base: string): LastTiming | null {
  const progress = join(lab, `${base}.progress.json`);
  const file = timingPath(progress);
  const read = (f: string): unknown => {
    try {
      return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null;
    } catch {
      return null;
    }
  };
  const t = parseTiming(read(file));
  if (t !== null) return { timing: t, from: "timing", file, source: timingLine(t) };
  const p = read(progress) as Progress | null;
  const fromP = p === null || typeof p !== "object" ? null : timingFromProgress(p);
  if (fromP === null) return null;
  return { timing: fromP, from: "progress", file: progress, source: timingLine(fromP, "progress") };
}
