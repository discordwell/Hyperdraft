// What a fight's tier pays on top of its cells (A4 r2, the fixer, 2026-12-20; LN540, LN541: a fight's gold is "more for an
// elite and more again for a boss", as in Spire). Regression: the pack paid nothing for a fight's tier, so a Hard fight
// paid less prize money than a plain one (greedy, 80 dev runs: Act 1's a median 2 against 4) and an act's boss about a
// plain fight's. Each test here fails on that build.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseId, cloneState, createLog, encSim, finishEncounter, newRun, observe, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const [DEV] = seedsOf("dev", 1);
const CASE = (key: string): CaseId => caseId(`beast_${key}`);

/** A fight of the case, entered from the plan's first row with a fight already won (no run's first choice follows it). */
function fightIn(key: string): GameState {
  const state = cloneState(newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.closed.push(CASE("lockers"));
  state.run.act = game.content.cases[CASE(key)]!.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: CASE(key), soured: false, street: { act: state.run.act, day: 1 } });
  return state;
}

/** The fight won with every thing of the room behind one door, and closed: the prize money it paid, and the state after. */
function won(key: string): { readonly paid: number; readonly after: GameState } {
  const state = fightIn(key);
  const before = state.run.gold;
  const es = encSim({ game, state, log: createLog(false) });
  const cage = es.enc.mech![CAGE] as unknown as CageState;
  const kinds = ["x", "y"];
  cage.cells = [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }];
  es.enc.outcome = "victory";
  finishEncounter(encSim({ game, state, log: createLog(false) }));
  return { paid: state.run.gold - before, after: state };
}

describe("a fight's tier pays prize money on top of its cells", () => {
  // Rooms with no optional step, so nothing but the cells and the tier pays.
  const plain = () => won("guards").paid;

  it("a Hard fight pays more than a plain fight with the same cells, and an act's boss more again", () => {
    const hard = won("eyes").paid;
    const boss = won("boss").paid;
    expect(hard).toBeGreaterThan(plain());
    expect(boss).toBeGreaterThan(hard);
    expect([hard - plain(), boss - plain()]).toEqual([game.content.economy.gold.elite, game.content.economy.gold.boss]);
  });

  it("in Act 2 too, a Hard fight pays more than a plain fight, and the boss more again", () => {
    const [mid, hard, boss] = [won("a2_mid").paid, won("a2_choir").paid, won("a2_boss").paid];
    expect(hard).toBeGreaterThan(mid);
    expect(boss).toBeGreaterThan(hard);
    expect([hard - mid, boss - mid]).toEqual([game.content.economy.gold.elite, game.content.economy.gold.boss]);
  });

  // A guard, not the regression: the tier's pay stops where the run is won.
  it("the last floor's boss wins the run and pays only its cells", () => {
    const gate = won("a3_gate");
    expect(gate.after.screen).toEqual({ screen: "over", result: "won" });
    expect(gate.paid).toBe(won("a3_dock").paid);
  });

  it("the plan says before the fight what a Hard fight and the boss pay on top, the number the fight then pays", () => {
    const o = observe(game, newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
    const stops = o.run.map!.stops;
    const hard = stops.filter((s) => s.kind === "hard");
    expect(hard.length).toBeGreaterThan(0);
    for (const s of hard) expect(s.pays?.gold, s.id).toBe(won("eyes").paid - plain());
    const last = stops.find((s) => s.kind === LAST_STOP)!;
    expect(last.pays?.gold).toBe(won("boss").paid - plain());
    expect(last.pays!.gold).toBeGreaterThan(hard[0]!.pays!.gold);
    expect(hard[0]!.pays!.gold).toBeGreaterThan(0);
    for (const s of stops.filter((x) => x.kind === "fight")) expect(s.pays?.gold, s.id).toBe(0);
  });
});
