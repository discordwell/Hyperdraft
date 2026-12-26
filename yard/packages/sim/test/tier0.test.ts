// The engine's promises to everybody who plays on it, on any run by any choices: the first game, its choices drawn at random
// and cut short where one fails (tech-core rec 8). Raise YARD_RUNS for a longer look.

import fc from "fast-check";
import { expect, it } from "vitest";
import { foldEvents, legalActions, newRun, observe, projectView, seed, step } from "@yard/core";
import type { GameState } from "@yard/core";
import { noir } from "@yard/content-noir";

const RUNS = Number(process.env["YARD_RUNS"] ?? 40);
const anyRun = fc.record({ seed: fc.integer({ min: 0, max: 0xffffffff }), hard: fc.boolean(), picks: fc.array(fc.nat(), { minLength: 1, maxLength: 300 }), cut: fc.nat() });

/** Nobody may write in it any more. */
const frozen = <T>(x: T): T => {
  if (typeof x === "object" && x !== null && !Object.isFrozen(x)) {
    Object.freeze(x);
    Object.values(x).forEach(frozen);
  }
  return x;
};

it("the same seed and choices give the same run, from any save; a step leaves what it was given, and there is always one to take", () => {
  fc.assert(
    fc.property(anyRun, ({ seed: n, hard, picks, cut }) => {
      const states: GameState[] = [frozen(newRun(noir, { seed: seed(n), difficulty: hard ? "hard" : "regular" }))];
      for (const pick of picks) {
        const at = states.at(-1)!;
        const legal = legalActions(noir, at);
        expect(legal.length === 0).toBe(at.screen.screen === "over");
        if (legal.length === 0) break;
        const { action } = legal[pick % legal.length]!;
        // A frozen state is refused by an engine that writes in it.
        const r = step(noir, at, action);
        if (!r.ok) throw new Error("a move that was offered was refused");
        // What the events tell a page adds up to what is there, and telling nothing changes nothing.
        expect(foldEvents(projectView(at), r.events)).toEqual(projectView(r.state));
        const quiet = step(noir, at, action, { events: false });
        expect(quiet.ok && quiet.state).toEqual(r.state);
        states.push(frozen(r.state));
      }
      expect(observe(noir, states.at(-1)!).legal).toEqual(legalActions(noir, states.at(-1)!));
      const from = cut % states.length;
      let again = JSON.parse(JSON.stringify(states[from])) as GameState;
      for (const [i, next] of states.slice(from + 1).entries()) {
        const legal = legalActions(noir, again);
        const r = step(noir, again, legal[picks[from + i]! % legal.length]!.action);
        if (!r.ok) throw new Error("a move that was offered was refused");
        again = r.state;
        if (i % 20 === 0) expect(again).toEqual(next);
      }
      expect(again).toEqual(states.at(-1));
    }),
    { numRuns: RUNS },
  );
});
