// What a fight's tier pays on top of its cells (A4 r2, the fixer, 2026-12-20; LN540, LN541: a fight's gold is "more for an
// elite and more again for a boss", as in Spire). Regression: the pack paid nothing for a fight's tier, so a Hard fight
// paid less prize money than a plain one (greedy, 80 dev runs: Act 1's a median 2 against 4) and an act's boss about a
// plain fight's. Each test here fails on that build. Since A5 (LN540, 2026-12-20: "we should be like spire and be a bit
// random") each tier pays a range, 5 to 7 and 19 to 21, drawn once a fight; the last test fails on the flat pay.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, caseId, cloneState, createLog, encSim, finishEncounter, goldBounds, newRun, observe, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const [DEV] = seedsOf("dev", 1);
const CASE = (key: string): CaseId => caseId(`beast_${key}`);

/** A fight of the case, entered from the plan's first row with a fight already won (no run's first choice follows it), on
 * the key the plan gives it: an act's boss by its case alone, any other fight by the act and the day (run/map.ts `travel`). */
function fightIn(key: string, day = 1): GameState {
  const state = cloneState(newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.closed.push(CASE("lockers"));
  state.run.act = game.content.cases[CASE(key)]!.act;
  state.run.day = day;
  const boss = game.content.cases[CASE(key)]!.tier === "boss";
  startEncounter({ game, state, log: createLog(false) }, { caseId: CASE(key), soured: false, street: boss ? null : { act: state.run.act, day } });
  return state;
}

/** The fight won with every thing of the room behind one door, and closed: the prize money it paid, and the state after. */
function won(key: string, day = 1): { readonly paid: number; readonly after: GameState } {
  const state = fightIn(key, day);
  const before = state.run.gold;
  const es = encSim({ game, state, log: createLog(false) });
  const cage = es.enc.mech![CAGE] as unknown as CageState;
  const kinds = ["x", "y"];
  cage.cells = [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }];
  es.enc.outcome = "victory";
  finishEncounter(encSim({ game, state, log: createLog(false) }));
  return { paid: state.run.gold - before, after: state };
}

/** The least and the most a tier pays on top of a fight's cells. */
const ELITE = goldBounds(game.content.economy.gold.elite);
const BOSS = goldBounds(game.content.economy.gold.boss);
const within = (n: number, r: { readonly min: number; readonly max: number }): boolean => n >= r.min && n <= r.max;

describe("a fight's tier pays prize money on top of its cells", () => {
  // Rooms with no optional step, so nothing but the cells and the tier pays (Two Guards has one since 2026-12-22).
  const plain = () => won("drain").paid;

  it("a Hard fight pays more than a plain fight with the same cells, and an act's boss more again", () => {
    const hard = won("eyes").paid;
    const boss = won("boss").paid;
    expect(hard).toBeGreaterThan(plain());
    expect(boss).toBeGreaterThan(hard);
    expect([within(hard - plain(), ELITE), within(boss - plain(), BOSS)]).toEqual([true, true]);
  });

  it("in Act 2 too, a Hard fight pays more than a plain fight, and the boss more again", () => {
    const [mid, hard, boss] = [won("a2_mid").paid, won("a2_surgery").paid, won("a2_boss").paid];
    expect(hard).toBeGreaterThan(mid);
    expect(boss).toBeGreaterThan(hard);
    expect([within(hard - mid, ELITE), within(boss - mid, BOSS)]).toEqual([true, true]);
  });

  // A guard, not the regression: the tier's pay stops where the run is won.
  it("the last floor's boss wins the run and pays only its cells", () => {
    const gate = won("a3_gate");
    expect(gate.after.screen).toEqual({ screen: "over", result: "won" });
    expect(gate.paid).toBe(won("a3_dock").paid);
  });

  it("the plan says before the fight the range a Hard fight and the boss pay on top, the range the fight then pays in", () => {
    const o = observe(game, newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
    const stops = o.run.map!.stops;
    const hard = stops.filter((s) => s.kind === "hard");
    expect(hard.length).toBeGreaterThan(0);
    for (const s of hard) expect(s.pays?.goldRange, s.id).toEqual(ELITE);
    expect(within(won("eyes").paid - plain(), hard[0]!.pays!.goldRange!)).toBe(true);
    const last = stops.find((s) => s.kind === LAST_STOP)!;
    expect(last.pays?.goldRange).toEqual(BOSS);
    expect(within(won("boss").paid - plain(), last.pays!.goldRange!)).toBe(true);
    expect(BOSS.min).toBeGreaterThan(ELITE.max);
    expect(ELITE.min).toBeGreaterThan(0);
    for (const s of stops.filter((x) => x.kind === "fight")) expect([s.pays?.gold, s.pays?.goldRange], s.id).toEqual([0, undefined]);
  });

  // LN540 (2026-12-20; the owner: "Giving a flat 15 gold per fight and 30 for an elite fight is kinda meh; we should be like
  // spire and be a bit random"). Regression: a Hard fight paid 6 on top, every time.
  it("a Hard fight's pay on top is drawn a fight at a time from its range, the same fight paying the same", () => {
    const plainAt = (day: number) => won("guards", day).paid;
    const tops = Array.from({ length: 12 }, (_, i) => won("eyes", i + 1).paid - plainAt(i + 1));
    for (const t of tops) expect(within(t, ELITE), String(t)).toBe(true);
    expect(new Set(tops).size).toBeGreaterThan(1);
    expect(won("eyes", 3).paid).toBe(won("eyes", 3).paid);
    // An act's boss draws once on its case: its range, a number of it.
    expect(within(won("boss").paid - plain(), BOSS)).toBe(true);
  });
});
