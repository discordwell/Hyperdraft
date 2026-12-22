// A stage's long measures are made in full once (brief 5.46, LN377 and LN378; harness unit HZ). On 2026-12-14 the third
// game's probes stage was in its eighth round of fix and full measure, and the fourth game's slice waited most of a day
// on its probes' census: each fix round sent everything through its measures again, for one band.
//
// What the runner keeps of a stage's measuring, on its row (`StageState.measured`):
// - `full`: the round whose job made the full measures. That job is asked `--full` (harness/jobs/gate.ts puts it in every
//   measure's command); every later one is asked as changed only, the measures' default: each keeps the readings whose
//   content is unchanged and makes the rest, and makes everything when the engine or its players changed, saying why.
// - `reads`: each job read, with what each measure said it made again (its result's `making`).

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { StageId } from "../graph.ts";
import { gateJobFolder, gateJobPlanFile, readJobPlan } from "./job-start.ts";
import { readJson } from "./lanes.ts";
import { type MeasureTold, type RunState, type StageState, type Tx, freshMeasured } from "./state.ts";

/** A measures job's finished result in a round's folder: a stamp's or a head's name, not its spec, log or progress. */
const RESULT = /^[0-9a-f]{12}\.json$/;

/**
 * The round whose job made the stage's full measures. Kept on the row; for a row written before it was, the first
 * earlier round whose job left a result: a stage past its first full measure when this landed is past it (LN377).
 */
export function fullRound(dir: string, id: StageId, st: Pick<StageState, "round" | "measured">): number | null {
  if (st.measured?.full !== undefined && st.measured.full !== null) return st.measured.full;
  for (let r = 1; r < st.round; r++) {
    const folder = gateJobFolder(dir, id, r);
    if (existsSync(folder) && readdirSync(folder).some((f) => RESULT.test(f))) return r;
  }
  return null;
}

/**
 * The flag this round's measures job was started with, when it has a job: a round keeps it, so a job started before `--full`
 * existed is read on the tree it measured and not started again. Null before the round's first job.
 */
function roundFlag(dir: string, id: StageId, round: number): boolean | null {
  const plan = readJobPlan(gateJobPlanFile(dir, id, round));
  if (plan === null) return null;
  try {
    const spec = JSON.parse(readFileSync(plan.out.replace(/\.json$/, ".spec.json"), "utf8")) as { chunks?: { cmd?: unknown }[] };
    return (spec.chunks ?? []).some((c) => Array.isArray(c.cmd) && c.cmd.includes("--full"));
  } catch {
    return null;
  }
}

/**
 * How this round's measures job is asked: `flag`, whether `--full` is passed (the round's own job's flag once it has one,
 * else whether no earlier round made the stage's full measures), and `asked`, what its reading counts as on the row: a
 * round with no full measure before it makes the stage's full measure, whatever flag a job started before this landed.
 */
export function asking(dir: string, id: StageId, st: Pick<StageState, "round" | "measured">): { readonly flag: boolean; readonly asked: "full" | "changed" } {
  const full = fullRound(dir, id, st);
  const first = full === null || full >= st.round;
  return { flag: roundFlag(dir, id, st.round) ?? first, asked: first ? "full" : "changed" };
}

type Making = { readonly mode?: unknown; readonly whyAll?: unknown; readonly made?: unknown; readonly stood?: unknown; readonly lines?: unknown };

/**
 * What each measure of a job said it made: its result's `making` (builder B's shape), read at the boundary from
 * the lab file each chunk names. A result with none was made before measures said so: `unsaid`, never fresh.
 */
export function toldOf(dir: string, spec: unknown): readonly MeasureTold[] {
  const chunks = typeof spec === "object" && spec !== null && Array.isArray((spec as { chunks?: unknown }).chunks) ? ((spec as { chunks: unknown[] }).chunks as { lab?: unknown }[]) : [];
  return chunks.flatMap((c): MeasureTold[] => {
    if (typeof c.lab !== "string") return [];
    const file = join(dir, "lab", `${c.lab}.json`);
    let m: Making | null = null;
    try {
      const raw = JSON.parse(readFileSync(file, "utf8")) as { making?: Making };
      m = typeof raw.making === "object" && raw.making !== null ? raw.making : null;
    } catch {
      m = null;
    }
    if (m === null) return [{ lab: c.lab, mode: "unsaid", made: 0, stood: 0, why: "made before measures said what they made again: its readings are not marked" }];
    const mode = m.mode === "full" || m.mode === "changed" ? m.mode : "unsaid";
    const lines = Array.isArray(m.lines) ? m.lines.filter((x): x is string => typeof x === "string") : [];
    const why = typeof m.whyAll === "string" ? m.whyAll : lines[0] ?? null;
    return [{ lab: c.lab, mode, made: Array.isArray(m.made) ? m.made.length : 0, stood: Array.isArray(m.stood) ? m.stood.length : 0, why }];
  });
}

/** Records a round's measures on the stage's row and in the journal, once a round; the full measure's round is kept. None made: nothing. */
export function recordRead(dir: string, s: RunState, tx: Tx, id: StageId, round: number): void {
  const plan = readJobPlan(gateJobPlanFile(dir, id, round));
  const spec = plan === null ? null : readJson<unknown>(plan.out.replace(/\.json$/, ".spec.json"));
  if (spec === null) return;
  const st = s.stages[id]!;
  const { asked } = asking(dir, id, { round, ...(st.measured === undefined ? {} : { measured: st.measured }) });
  const m = (st.measured ??= freshMeasured());
  if (asked === "full" && m.full === null) m.full = round;
  if (m.reads.some((x) => x.round === round && x.asked === asked)) return;
  const told = toldOf(dir, spec);
  m.reads.push({ round, asked, told });
  const why = asked === "full" ? (round === m.full ? "its first full measure" : "no earlier round of this stage made its measures") : "after an earlier round, only what the round changed (LN378)";
  for (const t of told) tx.log("reading", `measured|${id}|r${round}|${t.lab}`, { stage: id, round, lab: t.lab, asked, made: t.mode, remade: t.made, stood: t.stood, ...(t.why === null ? {} : { said: t.why }), why });
}

/** STATUS.md's lines for how each stage's long measures were made. */
export function measuredLines(s: RunState): readonly string[] {
  const out: string[] = [];
  for (const [id, st] of Object.entries(s.stages)) {
    const m = st.measured;
    if (m === undefined || m === null) continue;
    const reads = m.reads.map((r) => `round ${r.round} ${r.asked === "full" ? "in full" : "changed only"}${r.told.length > 0 ? ` (${r.told.map((t) => `${t.lab}: ${t.mode === "unsaid" ? "not said" : `${t.made} made, ${t.stood} stood`}`).join("; ")})` : ""}`);
    if (reads.length > 0) out.push(`- ${id} measured ${reads.join(", ")}`);
  }
  return out;
}
