// A step back the runner took, taken back (brief 5.47, LN384; harness unit IA, `yard withdraw`). On 2026-12-15 the sixth
// game's probes stage asked to step back to the mechanic while its slice was building, and the runner took it at once:
// the mechanic opened a new round, the mechanic in text and the probes went round, and the slice's build in progress was
// marked not to be read. Under LN384 that step back would have been carried; withdrawing it puts the run back where the
// gate that took it stood, and reads that gate again under the rules as they are now.
//
// What it restores, from the step back's journal row:
// - the target to the round it had passed, and each stage the step back reopened to the round and status it had;
// - a stage caught at work: its workflow is its own again (its run id), read when it returns or from its result file;
// - the stage that stepped back: at its gate, which the next advance reads again;
// - the steps counted against the bounds.
// A row written since the step back kept them (`was`, run/state.ts `stepBack`) is restored from that; an older one is read
// back from the journal: each stage's last merge, its round rows and the row that set its round aside.
//
// It refuses, saying why, when a stage the step back reopened has since launched a round whose work would be lost. The
// target's own new round, launched, is set aside: its result is not read (the session stops its workflow), and what its
// lane holds stays on its branch.

import { STAGES, type StageId, stageOf, stepBackBounds } from "../graph.ts";
import type { JournalRow } from "./journal.ts";
import { type LoopState, type RunState, type StageState, type StepWas, Tx, workFor } from "./state.ts";

export type Withdrawal = {
  /** The step back's journal row's key. */
  readonly key: string;
  readonly from: StageId;
  readonly to: StageId;
  readonly round: number;
  readonly at: string;
  /** Each stage it restores: the row it gets back, and where it stands now. */
  readonly stages: readonly { readonly id: StageId; readonly now: { readonly round: number; readonly status: string }; readonly back: StageState }[];
  /** The target's round launched since, set aside: its workflow is the session's to stop. */
  readonly setAside: { readonly id: StageId; readonly round: number; readonly run: string | null } | null;
  readonly stops: RunState["stops"] | null;
  readonly finished: string | null | undefined;
};

/** The roles that open a new loop (run/state.ts `nextRound` with its loop reset). */
const RESETS = new Set(["first", "rerun", "following", "again", "step-back", "bold-lens", "after-halt"]);

const freshLoop = (): LoopState => ({ fix: 0, premise: false, look: 0, redo: 0, amended: false, band: 0, good: 0, flat: 0, gap: null, since: null, cost: null, read: null });

/** A round row's round and role: `round|<id>|r<n>`, and its regate copies `round|<id>|r<n>|regate<k>`. */
const roundRows = (journal: readonly JournalRow[], id: StageId, before: string): JournalRow[] => journal.filter((r) => r.event === "round" && r.stage === id && r.at < before && r.key.startsWith(`round|${id}|r`));

/** A stage's loop as its round rows left it at `round`, read back from the journal for a row written before `was`. */
export function loopFromJournal(journal: readonly JournalRow[], id: StageId, round: number, before: string): LoopState {
  const g = stageOf(id);
  const rows = roundRows(journal, id, before).filter((r) => (r.round ?? 0) <= round);
  // The last round of each number stands (a regate re-opens one); the loop starts at the last reset at or before it.
  const byRound = new Map<number, JournalRow>();
  for (const r of rows) byRound.set(r.round ?? 0, r);
  const L = freshLoop();
  let start = 1;
  for (let n = 2; n <= round; n++) if (RESETS.has(String(byRound.get(n)?.["role"] ?? ""))) start = n;
  for (let n = start + 1; n <= round; n++) {
    const role = String(byRound.get(n)?.["role"] ?? "");
    if (role === "premise") L.premise = true;
    else if (role === "look-fix") L.look += 1;
    else if (role === "band") L.band += 1;
    else if (role === "redo") L.redo += 1;
    else if (role === "amend-packet" && !g.fix.includes(role)) L.amended = true;
    else if (role === "get-good" || role === "tune") L.good += 1;
    else if (g.fix.includes(role)) L.fix += 1;
  }
  L.read = start;
  L.since = journal.find((r) => r.event === "started" && r.stage === id && r.round === start && r.at < before)?.at ?? null;
  return L;
}

/** A stage as it stood just before `at`, read back from the journal (a step back's row written before `was`). */
function stageFromJournal(journal: readonly JournalRow[], s: RunState, id: StageId, at: string): StageState {
  const now = s.stages[id]!;
  const opened = journal.find((r) => r.at === at && r.event === "round" && r.stage === id);
  const round = (opened?.round ?? now.round) - 1;
  const orphan = journal.find((r) => r.at === at && r.key === `orphan|${id}|r${round}`);
  const own = roundRows(journal, id, at).filter((r) => r.round === round).at(-1);
  const role = round <= 1 && own === undefined ? "first" : String(own?.["role"] ?? "first");
  const why = round <= 1 && own === undefined ? "its first round" : String(own?.["why"] ?? "its first round");
  const starts = journal.filter((r) => r.event === "started" && r.stage === id && r.round === round && r.at < at);
  const merge = journal.filter((r) => r.event === "merge" && r.stage === id && r.round === round && r.at < at).at(-1);
  const what = String(orphan?.["what"] ?? "");
  const status = orphan === undefined ? (merge !== undefined ? "done" : "pending") : what.startsWith("it was gating") ? "gating" : what.startsWith("it was between") ? "ready" : "running";
  const lastStart = starts.at(-1);
  return {
    ...structuredClone(now),
    status,
    round,
    part: status === "done" || status === "pending" ? 0 : Number(lastStart?.["part"] ?? 0) + (status === "ready" ? 1 : 0),
    role,
    why,
    work: workFor(id, role),
    run: orphan === undefined ? (status === "done" ? (typeof lastStart?.["run"] === "string" ? lastStart["run"] : null) : null) : typeof orphan["run"] === "string" ? orphan["run"] : null,
    started: starts[0]?.at ?? null,
    progress: at,
    merged: merge === undefined ? null : String(merge["commit"] ?? ""),
    outcome: merge === undefined ? null : (String(merge["outcome"] ?? "passed") as StageState["outcome"]),
    revive: null,
    after: null,
    hold: null,
    loop: loopFromJournal(journal, id, round, at),
    listed: { bands: [], defects: [], pictures: [], advisories: [] },
    follow: null,
  };
}

/** The runner's last step back from `from` not yet withdrawn, with what it restores; throws, saying why, when it cannot. */
export function withdrawal(s: RunState, journal: readonly JournalRow[], from: StageId): Withdrawal {
  stageOf(from);
  const taken = journal.filter((r) => r.event === "step-back" && r.stage === from && r["by"] === undefined);
  const row = [...taken].reverse().find((r) => !journal.some((w) => w.key === `withdrawn|${r.key}`));
  if (row === undefined) throw new Error(`${from} has no step back of the runner's to withdraw${taken.length > 0 ? " (each one is withdrawn already)" : ""}`);
  const to = String(row["to"]);
  const was = row["was"] as StepWas | undefined;
  // An older row: the target, the stages its reopening row names, and those it set aside or opened a round of at once (a
  // round row whose key an earlier row held was never written, so the reopening row's list is read first).
  const by = (w: unknown): boolean => typeof w === "string" && (w.includes(`stepped back from ${from}`) || w.includes(`${from} stepped back to ${to}`));
  const reopened = journal.filter((r) => r.at === row.at && r.event === "stale" && Array.isArray(r["stages"]) && by(r["why"])).flatMap((r) => r["stages"] as string[]);
  const atOnce = journal.filter((r) => r.at === row.at && r.stage !== undefined && ((r.event === "round" && by(r["why"])) || r.key.startsWith("orphan|"))).map((r) => r.stage!);
  const moved = was !== undefined ? Object.keys(was.stages) : STAGES.map((g) => g.id).filter((x) => x === to || reopened.includes(x) || atOnce.includes(x));
  const back = (id: StageId): StageState => (was !== undefined ? structuredClone(was.stages[id]!) : stageFromJournal(journal, s, id, row.at));
  // A stage it reopened that has since launched a round: that round's work would be lost.
  const launched = moved.filter((id) => id !== to && journal.some((r) => r.event === "started" && r.stage === id && r.at > row.at && (r.round ?? 0) > back(id).round));
  if (launched.length > 0) throw new Error(`${launched.map((id) => `${id} launched round ${s.stages[id]!.round} since the step back`).join(", ")}: withdrawing it would lose that round's work, so it is refused. Let the round end, then send the game where it should go with \`pnpm yard back\`.`);
  const target = s.stages[to]!;
  const setAside = journal.some((r) => r.event === "started" && r.stage === to && r.at > row.at) ? { id: to, round: target.round, run: target.run } : null;
  const restored = moved.map((id) => {
    const b = back(id);
    // The stage that stepped back is at its gate again: the next advance reads it under the rules as they are now.
    const st: StageState = id === from ? { ...b, status: "gating", hold: null, run: b.run, outcome: null, merged: null } : b;
    // What was carried and measured since is the stage's own record, and stays.
    const now = s.stages[id]!;
    return { id, now: { round: now.round, status: now.status }, back: { ...st, ...(now.measured !== undefined ? { measured: now.measured } : {}), ...(now.carried !== undefined ? { carried: now.carried } : {}), ...(now.backs !== undefined ? { backs: now.backs } : {}) } };
  });
  return { key: row.key, from, to, round: row.round ?? 0, at: row.at, stages: restored, setAside, stops: was?.stops ?? null, finished: was?.finished };
}

/** Applies a withdrawal: each stage's row back, the bounds given back, one journal row and one decision. */
export function applyWithdrawal(s: RunState, tx: Tx, w: Withdrawal, why: string): void {
  for (const x of w.stages) s.stages[x.id] = structuredClone(x.back);
  for (const b of stepBackBounds(w.from, w.to)) if ((s.steps[b.key] ?? 0) > 0) s.steps[b.key] = s.steps[b.key]! - 1;
  if (w.stops !== null) {
    for (const g of STAGES.filter((x) => x.stop !== undefined && w.stages.some((y) => y.id === x.id))) s.stops[`${g.stop!}`] = structuredClone(w.stops[`${g.stop!}`]);
    if (w.finished !== undefined) s.finished = w.finished;
  }
  const kept = w.stages.filter((x) => x.back.status === "running" || x.back.status === "ready" || (x.back.status === "gating" && x.id !== w.from));
  tx.log("withdrawn", `withdrawn|${w.key}`, {
    stage: w.from,
    round: w.round,
    to: w.to,
    why,
    restored: w.stages.map((x) => ({ stage: x.id, round: x.back.round, status: x.back.status, run: x.back.run, was: x.now })),
    ...(w.setAside === null ? {} : { setAside: w.setAside }),
    what: `the step back from ${w.from} to ${w.to} at ${w.at} is withdrawn: ${w.to} is at round ${s.stages[w.to]!.round} again, ${w.from}'s round ${w.round} gate is read again under the rules as they are now${kept.length > 0 ? `, and ${kept.map((x) => `${x.id}'s round ${x.back.round}${x.back.run ? ` (${x.back.run})` : ""}`).join(", ")} ${kept.length === 1 ? "is its stage's" : "are their stages'"} again, read when ${kept.length === 1 ? "it returns" : "they return"}` : ""}`,
  });
  tx.decide(w.from, "runner", `Withdrew the step back from ${w.from} to ${w.to} (${w.at}): ${why}`, "keep it, and rebuild what it reopened", "journal.jsonl", "send the game back with `pnpm yard back`", `withdrawn|${w.key}`);
}
