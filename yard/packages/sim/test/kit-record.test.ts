// The promise that a number told to a lead is true: how many of a fight's turns were quiet (2026-12-24) is read off the turn
// the fight last cost health in (src/kit-record.ts), and that is held here against the run's own states.

import { expect, it } from "vitest";
import type { Action } from "@yard/core";
import { legalActions, newRun, observe, seed, step } from "@yard/core";
import { RunRecord, quietTurns } from "../src/kit-record.ts";
import { probe1 } from "../../content-probe/src/index.ts";

/** A run that plays the first card it can `plays` times a turn and else takes the first way there is: its row's fights, and the turn each last cost health in as its states have it. */
function run(from: number, plays: number) {
  let state = newRun(probe1, { seed: seed(from), difficulty: "regular" });
  const record = new RunRecord(probe1, state);
  const seen: number[] = [];
  let fighting = false;
  for (let n = 0, turn = 0, done = 0; n < 600 && state.screen.screen !== "over"; n++) {
    const before = state;
    const enc = before.screen.screen === "encounter" ? before.screen.enc : null;
    if (enc !== null && !fighting) (seen.push(0), (turn = 0));
    fighting = enc !== null;
    if (enc !== null && enc.turn !== turn) [turn, done] = [enc.turn, 0];
    const legal = legalActions(probe1, before);
    const is = (t: Action["t"]) => legal.find((l) => l.action.t === t);
    const next = (enc === null ? undefined : done++ < plays ? (is("play") ?? is("endTurn")) : is("endTurn")) ?? legal[0]!;
    const r = step(probe1, before, next.action);
    if (!r.ok) throw new Error(`refused ${next.key}`);
    record.step(before, observe(probe1, before), next.action, r.state, r.events);
    state = r.state;
    if (enc !== null && state.run.hp < before.run.hp) seen[seen.length - 1] = enc.turn;
  }
  return { fights: record.finish(state).fights, seen };
}

it("the turn a fight last cost health in is the last after which the run stood with less, in every fight of a run", () => {
  const runs = [run(1, 1), run(2, 2), run(3, 9)];
  for (const { fights, seen } of runs) expect(fights.map((f) => f.lastHurt)).toEqual(seen);
  const quiet = runs.flatMap((r) => r.fights).map((f) => quietTurns(f) ?? 0);
  expect([quiet.includes(0), quiet.some((n) => n > 0)]).toEqual([true, true]);
});
