// A round taken back to the end of the one before it, and the games that were under way when a gate stopped being able to
// hold a stage (the owner, 2026-12-21, BRIEF 5.89).
//
// Before that date a stage's checks were read before its work reached the trunk, and one that failed held it there: a
// round opened to turn it green, or the stage stood at its gate for a measure, a record, the machine or a judgment. A
// run's state written then still says so. `takeNewRule` puts each such stage where its last round's work came back, and
// the ordinary pass of `advance` ends that round as it ends any: it never asks why the old round was opened, since the
// new end reads the work and decides. It runs once a run (`RunState.rule`).

import { STAGES, type StageId, stageOf } from "../graph.ts";
import type { JournalRow } from "./journal.ts";
import { type RunState, Tx, workFor } from "./state.ts";

/** Whether the work of a stage's last round is where its agents left it: in its lane, or on its branch. */
export type WorkAt = (id: StageId) => boolean;

/** Why a stage's unlaunched round may not be taken back, or null: it launched, it is no round an end opened, or the round before it landed. */
function notBack(s: RunState, journal: readonly JournalRow[], id: StageId, workAt: WorkAt): string | null {
  const st = s.stages[id]!;
  if (st.round < 2 || st.run !== null || st.started !== null || !["pending", "ready", "held"].includes(st.status)) return `${id} is ${st.status} at round ${st.round}: only a round its last end opened, before it is launched, is taken back`;
  const before = journal.filter((r) => r.stage === id && r.round === st.round - 1);
  if (!before.some((r) => r.event === "gate")) return `round ${st.round} was not opened by the end of round ${st.round - 1}`;
  if (before.some((r) => r.event === "merge")) return `round ${st.round - 1} landed`;
  return stageOf(id).lanes.length === 0 || workAt(id) ? null : `round ${st.round - 1}'s work is not in its lane`;
}

/**
 * Takes back a round the last end opened and nobody has launched: the stage stands at the end of the round before it, that
 * round's count given back. Throws, changing nothing, with why when it may not.
 */
export function withdrawRound(s: RunState, tx: Tx, journal: readonly JournalRow[], id: StageId, workAt: WorkAt, why: string): number {
  const st = s.stages[id];
  if (st === undefined) throw new Error(`${id}: no such stage`);
  const no = notBack(s, journal, id, workAt);
  if (no !== null) throw new Error(no);
  const round = st.round - 1;
  const opened = journal.filter((r) => r.event === "round" && r.stage === id && r.round === round).at(-1);
  const taken = st.role;
  if (taken === "premise") st.loop.premise = false;
  else if (st.loop.fix > 0) st.loop.fix -= 1;
  st.round = round;
  st.takenBack = (st.takenBack ?? 0) + 1;
  st.role = typeof opened?.["role"] === "string" ? opened["role"] : "first";
  st.why = typeof opened?.["why"] === "string" ? opened["why"] : "its first round";
  st.work = workFor(id, st.role);
  st.part = st.work.length - 1;
  st.status = "gating";
  st.hold = null;
  st.started = journal.find((r) => r.event === "started" && r.stage === id && r.round === round)?.at ?? tx.at;
  st.progress = tx.at;
  st.merged = null;
  st.outcome = null;
  tx.log("by hand", `by-hand|taken-back|${id}|r${round + 1}|${tx.at}`, { stage: id, round, what: `${id}'s round ${round + 1} (${taken}), opened by the end of round ${round} and never launched, is taken back, and round ${round} is ended again: ${why}` });
  return round;
}

/** The roles of a round no gate opened: a send-back's, a step back's, a halt's answer. */
const NOT_A_GATES: ReadonlySet<string> = new Set(["first", "again", "following", "rerun", "step-back", "bold-lens", "after-halt"]);

/** Takes the rule that a check advises and never blocks into a run from before it (the head of this file). */
export function takeNewRule(s: RunState, tx: Tx, journal: readonly JournalRow[], workAt: WorkAt): boolean {
  if (s.rule === "advice") return false;
  s.rule = "advice";
  const why = "a check advises and never holds a stage (BRIEF 5.89)";
  // A halt for one stage's gate: the machine's, a gate red past its rounds, a step back past its bound.
  const halt = s.halt as { readonly reason: string; readonly stage: StageId | null } | null;
  if (halt !== null && ["machine", "gate-red", "step-back-bound"].includes(halt.reason)) {
    const st = halt.stage === null ? undefined : s.stages[halt.stage];
    if (st !== undefined && st.status === "failed") st.status = "gating";
    s.halt = null;
    tx.log("resume", `rule|halt|${halt.stage ?? "-"}`, { stage: halt.stage ?? undefined, what: `the halt (${halt.reason}) is lifted: ${why}` });
  }
  for (const g of STAGES) {
    const st = s.stages[g.id]!;
    if (st.status === "gating" && st.hold !== null) {
      tx.log("listed", `rule|hold|${g.id}|r${st.round}`, { stage: g.id, round: st.round, what: `${g.id} no longer waits on ${st.hold}: ${why}, so its round ${st.round} is ended now` });
      st.hold = null;
    } else if (!NOT_A_GATES.has(st.role) && notBack(s, journal, g.id, workAt) === null) withdrawRound(s, tx, journal, g.id, workAt, why);
  }
  tx.log("listed", "rule|advice", { what: `this run's stages are ended by one question from here on, whether the game can be played through: ${why}` });
  return true;
}
