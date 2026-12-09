// The frozen-seed scorecard and the grade (DESIGN 2.8: "The grade is the first line of the last page. `pnpm yard status
// --for final` computes it"; F6's job asks for it). It draws no seed: it prints the tuning stage's one reading of the
// frozen seeds, the last verdicts the tuning stage's gate wrote (`<runs>/<game>/verdicts/F3.json`), every band with its
// value, interval, seeds, player and difficulty, and the grade the run's state gives (state.ts `gradeOf`).
//
// On the frozen read a core band holds when its value is inside the band; a value inside it and within its own
// interval's half-width of an edge holds, and is printed "near the edge" (2.8: about 3 points either way at the frozen
// seeds). A band on a proposed number (an advisory target) is read and printed beside the grade, and decides nothing.

import type { Check, Verdict } from "../checks/types.ts";
import type { Target } from "../targets.ts";
import type { Grade, RunState } from "./state.ts";
import { gradeOf } from "./state.ts";
import type { VerdictFile } from "./verdict.ts";

/** The stage whose last reading is the frozen read: tuning the run on Hard (graph.ts; F3.md "Stable"). */
export const FROZEN_STAGE = "F3";

/**
 * The core bands of 2.8 and whether each decides the grade. Hard's centre decides only on a game a person has given
 * a verdict on; on a new game it is a verdict about another game, printed and never deciding.
 */
export const CORE: Readonly<Record<string, { readonly decides: boolean; readonly said?: string }>> = {
  "hard.beatable": { decides: true },
  "hard.centre": { decides: false, said: "anchored on another game" },
  "bold.goes-off": { decides: true },
  "status.not-dead": { decides: true },
  "luck.poor-start": { decides: false, said: "read and printed" },
};

export type ScoreRow = {
  readonly check: string;
  readonly target: string | null;
  readonly what: string;
  readonly line: string | null;
  /** holds: a band read and inside; open: read and outside; unread: blind, undecided or untrusted. */
  readonly stands: "holds" | "open" | "unread";
  readonly state: Verdict["state"];
  readonly value: number | null;
  readonly interval: readonly [number, number] | null;
  readonly nearEdge: boolean;
  readonly decides: boolean;
  readonly core: boolean;
  /** The target is a proposed number (advisory): printed beside the grade, deciding nothing. */
  readonly proposed: boolean;
  readonly seeds: string;
  readonly player: string;
  readonly difficulty: string;
};

export type Scorecard = {
  readonly game: string;
  readonly grade: Grade;
  /** The reading: when, at which commit, on how many seeds, and whether those were the frozen seeds. */
  readonly read: { readonly at: string; readonly commit: string; readonly seeds: readonly string[]; readonly frozen: boolean } | null;
  readonly rows: readonly ScoreRow[];
  /** Why there is no scorecard, or what it lacks. */
  readonly lacks: readonly string[];
};

const edges = (t: Target): readonly number[] => (typeof t.value === "number" ? [t.value] : Array.isArray(t.value) ? [...t.value] : []);

/** Whether a value that holds sits within its interval's half-width of an edge of its band. */
export function nearEdge(value: number | null, interval: readonly [number, number] | null | undefined, t: Target | undefined): boolean {
  if (value === null || interval == null || t === undefined) return false;
  const half = (interval[1] - interval[0]) / 2;
  return edges(t).some((e) => Math.abs(value - e) <= half);
}

/** The scorecard from the run's state, the tuning stage's last verdicts, the registry's checks and the targets. */
export function scorecard(o: { readonly game: string; readonly state: RunState | null; readonly frozen: VerdictFile | null; readonly checks: ReadonlyMap<string, Check>; readonly targets: Readonly<Record<string, Target>>; readonly frozenSeeds: number }): Scorecard {
  const lacks: string[] = [];
  const grade: Grade = o.state === null ? { grade: "not done", why: ["no run state: the run has not started"] } : gradeOf(o.state);
  if (o.state === null) lacks.push(`no run of ${o.game}: its state.json is not there`);
  if (o.frozen === null) {
    lacks.push(`no reading of the tuning stage (${FROZEN_STAGE}): its gate has not run, so the frozen seeds were never read`);
    return { game: o.game, grade, read: null, rows: [], lacks };
  }
  const seeds = [...new Set(o.frozen.verdicts.map((v) => v.stamp.seeds).filter((s) => s !== "none"))];
  const frozen = seeds.length > 0 && seeds.every((s) => s === String(o.frozenSeeds));
  if (!frozen) lacks.push(`the tuning stage's last reading is not the frozen read: it is on ${seeds.join(", ") || "no"} seeds, the frozen read on ${o.frozenSeeds} (seeds.frozen)`);
  const rows: ScoreRow[] = [];
  for (const v of o.frozen.verdicts) {
    const check = o.checks.get(v.check);
    const id = check?.target ?? null;
    const t = id === null ? undefined : o.targets[id];
    const cls = o.frozen.classes[v.check] ?? check?.cls;
    if (cls !== "band" && t === undefined) continue;
    const core = id !== null && id in CORE;
    const proposed = t !== undefined && t.cls === "advisory";
    const read = v.state === "pass" || v.state === "fail";
    const value = typeof v.value === "number" ? v.value : null;
    const interval = v.interval ?? null;
    rows.push({
      check: v.check,
      target: id,
      what: t?.what ?? v.check,
      line: t?.line ?? null,
      stands: !read ? "unread" : v.state === "pass" ? "holds" : "open",
      state: v.state,
      value,
      interval,
      nearEdge: v.state === "pass" && nearEdge(value, interval, t),
      decides: core && CORE[id!]!.decides && !proposed,
      core,
      proposed,
      seeds: v.stamp.seeds,
      player: v.stamp.player,
      difficulty: v.stamp.difficulty,
    });
  }
  const order = (r: ScoreRow) => (r.decides ? 0 : r.core ? 1 : r.proposed ? 3 : 2);
  rows.sort((a, b) => order(a) - order(b) || a.check.localeCompare(b.check));
  if (!rows.some((r) => r.decides)) lacks.push("no band that decides the grade was read in the tuning stage's last reading");
  return { game: o.game, grade, read: { at: o.frozen.at, commit: o.frozen.machine.commit, seeds, frozen }, rows, lacks };
}

/** The scorecard as the lines `yard status --for final` prints: the grade first. */
export function scorecardLines(s: Scorecard): string[] {
  const out = [`Grade: ${s.grade.grade}`, ...s.grade.why.map((w) => `  ${w}`)];
  const deciding = s.rows.filter((r) => r.decides);
  const proposed = s.rows.filter((r) => r.proposed);
  if (deciding.length > 0) out.push(`${s.grade.grade === "tuned" ? "Tuned" : "Read"} on ${deciding.length} deciding bands${proposed.length > 0 ? `; ${proposed.length} more read on a proposed number: ${proposed.every((r) => r.stands === "holds") ? "inside" : "not all inside"}` : ""}.`);
  if (s.rows.some((r) => r.target === "hard.centre")) out.push("Hard's centre is anchored on another game.");
  if (s.read !== null) out.push(`The ${s.read.frozen ? "frozen" : "last"} read: ${FROZEN_STAGE}'s gate at ${s.read.at}, commit ${s.read.commit}, on ${s.read.seeds.join(", ") || "no"} seeds`);
  for (const r of s.rows) {
    const v = r.value === null ? "no value" : `${r.value}${r.interval === null ? "" : ` [${r.interval[0]}, ${r.interval[1]}]`}`;
    const role = r.decides ? "decides" : r.core ? `core, does not decide${CORE[r.target!]?.said ? ` (${CORE[r.target!]!.said})` : ""}` : r.proposed ? "a proposed number" : "band";
    out.push(`  ${r.stands.padEnd(6)} ${r.check}: ${v}${r.line === null ? "" : `, its line ${r.line}`}${r.nearEdge ? ", near the edge" : ""}; ${role}; ${r.player} on ${r.difficulty}, ${r.seeds} seeds`);
  }
  for (const l of s.lacks) out.push(`lacks: ${l}`);
  return out;
}
