// What the gods hold out between fights (BRIEF 5.39, 5.42; LN612): a couple of gifts, each of which she may leave, and whose price comes
// later. Whole runs from stop to stop, each fight won where it stands.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { debtRunIn } from "./helpers/fight.ts";
import type { Way } from "./helpers/stops.ts";
import { keysOf, run, stepped, until } from "./helpers/stops.ts";

const { perAct, perRun } = DEBT_TUNING;
const gifts = (s: GameState): string[] => (s.screen.screen === "over" ? [] : keysOf(s).filter((k) => k.startsWith("mech:debt:take:")));
const takes: Way = (keys) => keys.find((k) => k.startsWith("mech:debt:take:"));
const owed = (s: GameState): number => debtRunIn(s.run).owed.length;
const pump = (seed: number, way?: Way): GameState => until(seed, (s) => s.run.act === 4 && gifts(s).length > 0, "regular", way);

it("two gifts an act and eight a run, for whoever takes all she can; each costs nothing as she takes it, and nobody leaves an act owing", () => {
  const taken = [0, 0, 0, 0, 0];
  let last: GameState | null = null;
  for (const s of run(3, "regular", takes)) {
    if (last !== null && owed(s) > owed(last)) {
      taken[s.run.act]! += 1;
      expect([s.run.hp >= last.run.hp, s.run.gold, s.run.relics, Object.keys(s.run.deck)]).toEqual([true, last.run.gold, last.run.relics, Object.keys(last.run.deck)]);
    }
    if (last !== null && s.run.act > last.run.act) expect(owed(s)).toBe(0);
    last = s;
  }
  expect([taken.slice(1), perAct * 4]).toEqual([[perAct, perAct, perAct, perAct], perRun]);
});

it("every offer has a couple of things and a way past them, after which she owes nothing", () => {
  let met = 0;
  for (const s of run(4)) {
    if (gifts(s).length === 0) continue;
    met++;
    const past = keysOf(s).find((k) => k.startsWith("mech:debt:") && !k.startsWith("mech:debt:take:"))!;
    expect([gifts(s).length, gifts(stepped(s, past)).length, owed(stepped(s, past))]).toEqual([2, 0, 0]);
  }
  expect(met).toBeGreaterThanOrEqual(4);
});

// Regression (2026-12-22): Act 4 has one road, and its pump room held out the same two in every run.
it("the last Rest holds out other gifts in another run", () => {
  expect(new Set([1, 2, 3, 4, 5, 6].map((n) => gifts(pump(n)).sort().join())).size).toBeGreaterThan(3);
});
