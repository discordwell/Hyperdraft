// A player that wins through the acts the game has, where the measures are first read (the HT check's "Not held" 3: on
// the second game's build at T5's end every player, the game's own included, lost every run by act 2, and every measure
// was read and printed on players who only lose). T5 is where a new game must have one: its stage settles the forks on
// the measures (A4 only stages the acts rough with random and greedy runs, and A5 certifies a reference player long
// after the pool is built on those readings). Held at T5 and every stage that reads the measures again: A3, A6, F3.
//
// Read from the growth measure (`pnpm discover:growth`), its arm that takes no card: the measuring player's whole runs
// on Hard with the bare starter, and how many it won. Under `measure.least-wins` the stage fails: the content is too
// hard for its strongest player, or the player is too weak for the content (`content.player-cause` says which), and
// every measure read on it is untrusted. The mend is the stage's: tune the pack, or widen the player
// (`players/search.json`), until it wins through.

import { LIMITS } from "../../targets.ts";
import type { Check, Verdict } from "../types.ts";
import { fewWins, labStamp, readOrMake, winsUnsettled } from "../content/lab-result.ts";

const ROW = "B5.29-wins-through";

const check: Check = {
  id: "players.wins-through",
  rows: [ROW],
  level: "lab",
  cls: "gate",
  side: { is: "advice", why: "the measuring player loses; a person may win" },
  measures: ["growth"],
  stages: ["T5", "A3", "A6", "F3"],
  on: { player: "reference", difficulty: "hard", acts: [1, 3] },
  plants: ["players.nobody-wins"],
  least: () => 1,
  needs: "The growth measure's whole runs on Hard (`pnpm discover:growth --game <game>`): the measuring player wins through the acts the game has, at least as often as a measure is read on, before any measure is acted on; the gate makes the growth measure when it is missing or stale.",
  async run(game, ctx): Promise<Verdict> {
    type M = import("../../../packages/discover/src/growth.ts").GrowthMeasured;
    const r = await readOrMake<M>(game, ctx, "growth", ROW);
    const m = r.result;
    const least = LIMITS["measure.least-wins"].value;
    const player = m?.players[0];
    const arm = m?.arms.find((a) => a.arm.id === `${player?.name}:draft:none`);
    const first = player === undefined || arm === undefined ? undefined : { what: player.what, won: arm.runs.filter((x) => x.result === "won").length, runs: arm.runs.length };
    const faults = [...r.faults];
    // A measure on a budget reads fewer runs than its full sample: it says the player wins too little only where the
    // runs it read can bear it (lab-result.ts `fewWins`; harness unit ID).
    const few = first === undefined ? null : fewWins(first.won, first.runs, m!.seeds.runs);
    const unsettled = first === undefined ? null : winsUnsettled(first.won, first.runs, m!.seeds.runs);
    if (first !== undefined && few !== null)
      faults.push({
        code: "players.nobody-wins",
        path: m!.game,
        message: `the measuring player (${first.what}) wins ${few} on Hard with the starter, under the ${least} a measure is read on (measure.least-wins): every growth, boss and tier reading of this stage compares runs that all lose`,
        row: ROW,
        fix: "make a strong player win through the acts the game has before acting on any measure: read content.player-cause first; where the player is the cause, widen it (players/search.json); where the game is, tune the pack (its foes' health and hits, the starter, the heals between fights) until the measuring player wins, then read the measures again",
      });
    return {
      check: check.id,
      state: faults.length > 0 || first === undefined ? "fail" : "pass",
      ...(first === undefined ? {} : { value: first.won }),
      examined: first?.runs ?? 0,
      stamp: labStamp(ctx, m),
      faults,
      evidence: first === undefined ? `no growth measure at ${r.shown}` : `the growth measure ${r.shown}: ${first.what} wins ${first.won} of ${first.runs} runs with the starter, taking no card; a measure is read on ${least} or more (measure.least-wins)${unsettled === null ? "" : `; ${unsettled}`}`,
    };
  },
};

export default check;
