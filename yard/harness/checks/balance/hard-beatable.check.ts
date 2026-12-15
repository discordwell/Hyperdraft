// Hard is beatable by play at its best (the owner, BRIEF 5.2 and 5.11: "Hard difficulty should be: you're able to win at
// about 25% of the time with Optimize strategy with full notes"; "Even an AI player should be able to beat hard"). The
// core band that decides the grade (targets.ts `hard.beatable`), read on the ladder the getting-good stages' job wrote
// (`players.ladder` holds the ladder itself): the reference rung's Hard win rate over the whole run, with its interval.
//
// At or over the line, it passes; under the line with the line inside its interval, it is undecided; with the whole
// interval under the line, it fails. Under the line, the player is mended first (5.3: a low win rate is a player finding
// first): the tuning stages read that from A6.md, and this verdict says which it is.

import { TARGETS } from "../../targets.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { LADDER_STAGES, REFERENCE_RUNG } from "../players/ladder.check.ts";
import type { Ladder } from "../players/ladder.check.ts";
import { latestJobResult, resultFaults, runsOf } from "../players/job-result.ts";

const ROW = "L53";

/** The band's state for a win rate and its interval, at the line. */
export function hardState(rate: number, interval: readonly [number, number], line: number): "pass" | "fail" | "undecided" {
  if (rate >= line) return "pass";
  return interval[1] < line ? "fail" : "undecided";
}

const check: Check = {
  id: "balance.hard-beatable",
  rows: ["L53", "L131"],
  level: "reference",
  cls: "band",
  holds: { stage: false, why: "a balance measure; tuning takes it" },
  stages: ["A6", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  target: "hard.beatable",
  plants: ["balance.reference-at-ten"],
  least: () => 1,
  async run(_game, ctx): Promise<Verdict> {
    const runs = runsOf(ctx);
    const stage = LADDER_STAGES.find((s) => latestJobResult(runs, ctx.gameId, s) !== null) ?? "A5";
    const got = latestJobResult(runs, ctx.gameId, stage);
    const head = resultFaults(got, { runs, game: ctx.gameId, stage, row: ROW, listed: [] });
    const line = TARGETS["hard.beatable"].value;
    const ref = (got?.result.measured as Ladder | undefined)?.rungs?.find((r) => r.rung === REFERENCE_RUNG);
    const faults: Fault[] = [...head.faults];
    if (got !== null && head.faults.length === 0 && ref === undefined) faults.push({ code: "balance.no-reference", path: got.file, message: `the ladder has no ${REFERENCE_RUNG} rung`, row: ROW, fix: "fit the game's run policy, then run the getting-good job again" });
    const stamp = { ...ctx.stamp, player: REFERENCE_RUNG, difficulty: "hard", acts: "1-3", seeds: ref === undefined ? "none" : `${ref.runs} confirm` };
    if (ref === undefined || faults.length > 0) return { check: check.id, state: "fail", examined: 0, stamp, faults, evidence: got === null ? `no result of the ${stage} job` : `${got.file}: no reading of the reference` };
    const state = hardState(ref.winRate, ref.interval, line);
    if (state === "fail") faults.push({ code: "balance.hard-unbeaten", path: got!.file, message: `the reference wins ${ref.winRate}% [${ref.interval[0]}, ${ref.interval[1]}] of ${ref.runs} Hard runs, under the owner's ${line}%`, row: ROW, fix: "look for a stronger player first (the lab, a challenger, people's runs); ease the game only if that finds none" });
    return { check: check.id, state, value: ref.winRate, interval: ref.interval, examined: ref.runs, stamp, faults, evidence: `${stage}'s ladder ${got!.file}: the reference wins ${ref.winRate}% [${ref.interval[0]}, ${ref.interval[1]}] of ${ref.runs} Hard runs; the line is ${line}% or more (hard.beatable)` };
  },
};

export default check;
