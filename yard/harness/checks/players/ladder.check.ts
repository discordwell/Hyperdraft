// The ladder the getting-good stages' job wrote (DESIGN 4.4, C6 "the ladder is a ladder"; L129: "No balance number is
// trusted until the harness itself plays the game well"). Until this check the two stages held only `players.c0`, an
// advisory, and nothing read the job's result. It reads the latest result of the stage's job (harness/jobs/ladder.ts,
// in `<runs>/<game>/results/<stage>/`) and fails:
//
// - a result that is missing, halted or unfinished, or one whose job refused a part (the reference's rungs, refused
//   while the game has no fitted run policy);
// - a ladder with no reference rung, or missing any other rung of the whole ladder;
// - a rung that did not play every seed of the job's bill, or a bill that is not the confirm seeds (`seeds.confirm`);
// - a rung below the one under it beyond its interval: the upper end of their paired difference is under zero.
//
// It does not hold a rung to beat the one below (that is the certificate's reading, by the stage's seat), only that no
// rung is shown worse than the one under it.

import type { Check, Fault, Verdict } from "../types.ts";
import { LIMITS } from "../../targets.ts";
import { LADDER_RUNGS } from "../../jobs/ladder.ts";
import { latestJobResult, resultFaults, runsOf } from "./job-result.ts";

const ROW = "L129";
/** The stages whose job plays the ladder, the later first: without a stage named, the later's result is read. */
export const LADDER_STAGES = ["F2", "A5"] as const;
/** The rung the ladder must hold: the search with the game's own leaf and fitted drafter (ladder.ts `rungsOf`). */
export const REFERENCE_RUNG = "reference";

/** A ladder as the job folds it (ladder.ts `foldLadder`), as far as this check reads it. */
export type Ladder = {
  readonly rungs: readonly { readonly rung: string; readonly runs: number; readonly won: number; readonly winRate: number; readonly interval: readonly [number, number] }[];
  readonly steps: readonly { readonly upper: string; readonly lower: string; readonly diff: number | null; readonly interval: readonly [number, number] | null; readonly pairs: number }[];
};

/** The faults of a folded ladder against the seeds its bill names and the confirm seeds. */
export function ladderFaults(l: Ladder | undefined, billSeeds: number | undefined, file: string): Fault[] {
  const out: Fault[] = [];
  const fault = (code: string, path: string, message: string, fix: string | null): void => void out.push({ code, path, message, row: ROW, fix });
  if (l === undefined || !Array.isArray(l.rungs) || !Array.isArray(l.steps)) {
    fault("players.no-ladder", file, "the result holds no ladder (measured.rungs and measured.steps)", "run the getting-good stage's job, which folds its chunks into the ladder");
    return out;
  }
  const want = LIMITS["seeds.confirm"].value;
  if (billSeeds !== want) fault("players.seeds", file, `the job's bill names ${billSeeds ?? "no"} seeds; the ladder is read on the confirm seeds (seeds.confirm)`, "run the job with its default seeds");
  if (!l.rungs.some((r) => r.rung === REFERENCE_RUNG)) fault("players.no-reference", file, `the ladder has no ${REFERENCE_RUNG} rung (${l.rungs.map((r) => r.rung).join(", ") || "no rung"})`, "fit the game's run policy at the pilot stage (players/run-policy.json), then run the job again");
  // Every other rung of the whole ladder (the HD check, 2026-12-09: a ladder of the reference alone passed).
  for (const id of LADDER_RUNGS)
    if (id !== REFERENCE_RUNG && !l.rungs.some((r) => r.rung === id)) fault("players.rungs", id, `the ladder has no ${id} rung: it is read whole, ${LADDER_RUNGS.join(", ")}`, "run the getting-good stage's job, which plays every rung");
  for (const r of l.rungs) if (billSeeds !== undefined && r.runs !== billSeeds) fault("players.seeds", r.rung, `the ${r.rung} rung played ${r.runs} of the ${billSeeds} seeds its bill names`, "start the job again: it continues from its chunks");
  for (const s of l.steps) {
    if (s.interval === null) fault("players.unpaired", `${s.upper}>${s.lower}`, `${s.upper} and ${s.lower} share ${s.pairs} seeds, too few to pair`, "the rungs play the same seeds: run the job again");
    else if (s.interval[1] < 0) fault("players.below", `${s.upper}>${s.lower}`, `${s.upper} is below ${s.lower} beyond its interval: ${s.diff} points by seed [${s.interval[0]}, ${s.interval[1]}] over ${s.pairs} pairs`, "the rung that loses to a weaker one is the player to mend (DESIGN 5.3: a low win rate is a player finding first)");
  }
  return out;
}

const check: Check = {
  id: "players.ladder",
  rows: [ROW],
  level: "reference",
  cls: "gate",
  side: { is: "advice", why: "the harness's players, not the game" },
  certificate: true,
  stages: ["A5", "F2"],
  on: { player: "ladder", difficulty: "hard", acts: [1, 3] },
  plants: ["players.ladder-inverted", "players.ladder-refused"],
  least: () => 1,
  async run(_game, ctx): Promise<Verdict> {
    const runs = runsOf(ctx);
    const stage = ctx.stage != null && (LADDER_STAGES as readonly string[]).includes(ctx.stage) ? ctx.stage : (LADDER_STAGES.find((s) => latestJobResult(runs, ctx.gameId, s) !== null) ?? "A5");
    const got = latestJobResult(runs, ctx.gameId, stage);
    const head = resultFaults(got, { runs, game: ctx.gameId, stage, row: ROW, listed: [] });
    const measured = got?.result.measured as Ladder | undefined;
    const seeds = got?.result.job?.bill?.seeds;
    const faults = [...head.faults, ...(got === null || head.faults.some((f) => f.code === "players.halted" || f.code === "players.unfinished") ? [] : ladderFaults(measured, seeds, got.file))];
    const rungs = measured?.rungs ?? [];
    return {
      check: check.id,
      state: faults.length === 0 ? "pass" : "fail",
      examined: rungs.length,
      stamp: { ...ctx.stamp, player: rungs.map((r) => r.rung).join(",") || "none", difficulty: "hard", seeds: seeds === undefined ? "none" : `${seeds} confirm` },
      faults,
      evidence: [
        got === null ? `no result of the ${stage} job` : `${stage}'s job result ${got.file}`,
        ...rungs.map((r) => `${r.rung} ${r.winRate}% [${r.interval[0]}, ${r.interval[1]}] of ${r.runs}`),
        ...(measured?.steps ?? []).map((s) => `${s.upper} over ${s.lower}: ${s.diff ?? "unpaired"}${s.interval === null ? "" : ` [${s.interval[0]}, ${s.interval[1]}]`}`),
        faults.length === 0 ? "no fault" : `${faults.length} faults`,
      ].join("; "),
    };
  },
};

export default check;
