// The turn a fight last cost health in, as a run's row has it (src/kit-record.ts), beside the health read off each state of the same run.

import { describe, expect, it } from "vitest";
import type { Action } from "@yard/core";
import { legalActions, newRun, observe, seed, step } from "@yard/core";
import { RunRecord, quietTurns } from "../src/kit-record.ts";
import { probe1 } from "../../content-probe/src/index.ts";

/** A run that plays the first card it can `plays` times a turn and takes the first way everywhere else, and what its states say of each fight. */
function run(from: number, plays: number): { readonly fights: ReturnType<RunRecord["finish"]>["fights"]; readonly seen: readonly number[] } {
  let state = newRun(probe1, { seed: seed(from), difficulty: "regular" });
  const record = new RunRecord(probe1, state);
  const seen: number[] = [];
  let at = "", turn = 0, done = 0;
  for (let n = 0; n < 600 && state.screen.screen !== "over"; n++) {
    const before = state;
    const enc = before.screen.screen === "encounter" ? before.screen.enc : null;
    if (enc !== null && at !== `${before.run.act}/${before.run.day}/${enc.caseId}`) {
      at = `${before.run.act}/${before.run.day}/${enc.caseId}`;
      seen.push(0);
      turn = 0;
    }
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

describe("the turn a fight last cost health in", () => {
  it("is the last turn after which the run stood with less health, in every fight of a run", () => {
    const runs = [run(1, 1), run(2, 2), run(3, 9)];
    for (const { fights, seen } of runs) expect(fights.map((f) => f.lastHurt)).toEqual(seen);
    const all = runs.flatMap((r) => r.fights);
    expect(all.some((f) => f.lastHurt === f.turns)).toBe(true);
    expect(all.some((f) => (quietTurns(f) ?? 0) > 0)).toBe(true);
  });

  it("leaves quiet turns unsaid for a fight lost and for an older row", () => {
    expect([quietTurns({ turns: 8, lastHurt: 3, won: true }), quietTurns({ turns: 8, lastHurt: 8, won: false }), quietTurns({ turns: 8, won: true })]).toEqual([5, null, null]);
  });
});
