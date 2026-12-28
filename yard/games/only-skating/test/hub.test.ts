// What the gods hold out between fights (BRIEF 5.39, 5.42; LN612): a couple of gifts, each of which she may leave, and whose price comes
// later. Whole runs from stop to stop, each fight won where it stands.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { debtRunIn, read } from "./helpers/fight.ts";
import type { Way } from "./helpers/stops.ts";
import { keysOf, run, stepped, until } from "./helpers/stops.ts";

const { perAct, perRun, atOnce } = DEBT_TUNING;
const gifts = (s: GameState): string[] => (s.screen.screen === "over" ? [] : keysOf(s).filter((k) => k.startsWith("mech:debt:take:")));
const takes: Way = (keys) => keys.find((k) => k.startsWith("mech:debt:take:"));
const owed = (s: GameState): number => debtRunIn(s.run).owed.length;
const pump = (seed: number, way?: Way): GameState => until(seed, (s) => s.run.act === 4 && gifts(s).length > 0, "regular", way);

it("two gifts an act and eight a run, for whoever takes all she can; each costs nothing as she takes it, and stands in her next fight as a debt's Bailiff", () => {
  const taken = [0, 0, 0, 0, 0];
  let last: GameState | null = null;
  for (const s of run(3, "regular", takes)) {
    if (last !== null && owed(s) > owed(last)) {
      taken[s.run.act]! += 1;
      expect([s.run.hp >= last.run.hp, s.run.gold, s.run.relics, Object.keys(s.run.deck)]).toEqual([true, last.run.gold, last.run.relics, Object.keys(last.run.deck)]);
    }
    if (s.screen.screen === "encounter") expect(read(game, s).enc.enemies.filter((e) => (e.enemy as string).startsWith("bailiff_")).length).toBeGreaterThanOrEqual(Math.min(1, owed(s)));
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

// Regression (2026-12-24): a debt taken there was a Bailiff of 600 in the last fight, so nobody took one. It takes health there and then, unless
// she can still hold all eight, which the secret ending asks her to owe for.
it("a gift there takes health and is no debt, and is not held out to whom it would kill", () => {
  const s = pump(3), after = stepped(s, gifts(s)[0]!);
  expect([s.run.hp - after.run.hp, owed(after)]).toEqual([atOnce.hp, 0]);
  const with_ = (hp: number): number => gifts({ ...s, run: { ...s.run, hp } }).length;
  expect([with_(atOnce.hp), with_(atOnce.hp + 1)]).toEqual([0, 2]);
  // Never health for health (2026-12-24): Regrowth would take hers there and raise nothing.
  for (let n = 1; n <= 12; n++) expect(gifts(pump(n)), `run ${n}`).not.toContain("mech:debt:take:regrowth");
});
