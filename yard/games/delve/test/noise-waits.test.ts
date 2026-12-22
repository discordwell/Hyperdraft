// Who waits with the act's boss (2026-12-22; dig on; mechanics/noise/waits.ts), in the pack's own acts: the most that
// wait and what one more does, when they come in and where they stand, what they cost the test players, and that a run
// saved before them goes on.

import { describe, expect, it } from "vitest";
import type { ActNo, EncSim, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, observe, startEncounter } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { NoiseView } from "../mechanics/noise/index.ts";
import { arrivalCost, noise, waitsView, weightOf } from "../mechanics/noise/index.ts";
import { NOISE_TUNING } from "../mechanics/noise/tuning.ts";
import { joined } from "../mechanics/noise/waits.ts";
import type { NoiseRun, NoiseState, Wait } from "../mechanics/types.ts";
import { NOISE } from "../mechanics/types.ts";
import { edit, flat, read, work } from "./helpers/course-fixture.ts";

const WOLF = "delve_wolf";
const wolf = (level: number): Wait => ({ kind: WOLF, level });

/** A fight of the act entered with `run` as the noise's run state, on a deck of braces. */
function enter(n: number, run: NoiseRun): GameState {
  const deck = Array.from({ length: 20 }, () => ({ card: kindId("brace"), upgraded: false, tier: 1 }));
  const s: GameState = { ...cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 3)), screen: { screen: "board" } };
  s.run.act = run.act as ActNo;
  s.run.mech = { ...s.run.mech, [NOISE]: run as unknown as Json };
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: fightId(n), soured: false, street: null });
  return s;
}

const viewOf = (s: GameState): NoiseView => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("no fight");
  return v.mech![NOISE] as unknown as NoiseView;
};
const kindsOf = (s: GameState): string[] => read(s, game).enc.enemies.map((e) => e.enemy as string);
const runOf = (s: GameState): NoiseRun => s.run.mech![NOISE] as unknown as NoiseRun;
/** The fight one blow from won, with these arrivals told and not in. */
const told = (s: GameState, ...levels: number[]): GameState =>
  edit(s, (es: EncSim) => {
    const n = es.enc.mech![NOISE] as unknown as NoiseState;
    n.told = levels.map((level) => ({ kind: n.sends, level, due: es.enc.turn + 5 }));
  }, game);
const valueWon = (s: GameState): number => {
  const es = read(s, game);
  return noise.wonValue!(es, es.enc.mech![NOISE]!);
};

describe("who waits with the act's boss (rule noise.waits)", () => {
  it("three wait at most, and one more makes the lightest of them, the first of two alike, come a level heavier", () => {
    expect(NOISE_TUNING.waitMost).toBe(3);
    const three = joined(NOISE_TUNING, [wolf(2)], [wolf(1), wolf(1)]);
    expect(three).toEqual([wolf(2), wolf(1), wolf(1)]);
    expect(joined(NOISE_TUNING, three, [wolf(1)])).toEqual([wolf(2), wolf(2), wolf(1)]);
    expect(joined(NOISE_TUNING, three, [wolf(1), wolf(1), wolf(1)])).toEqual([wolf(3), wolf(2), wolf(2)]);
  });

  it("his fight shows them from its first turn, and they step in front of him one a turn from turn 2, as heavy as they were told", () => {
    let s = enter(7, { act: 1, count: 0, waits: [wolf(1), wolf(3), wolf(1)] });
    expect(viewOf(s).told.map((a) => [a.kind, a.level, a.soonest, a.latest, a.waited])).toEqual([[WOLF, 1, 1, 1, true], [WOLF, 3, 2, 2, true], [WOLF, 1, 3, 3, true]]);
    expect(kindsOf(s)).toEqual(["delve_tor"]);
    const line: number[] = [];
    for (let i = 0; i < 3; i++) {
      const r = work(s, "", game);
      expect(flat(r.events).filter((e) => e.e === "mech" && e.by === NOISE && e.ev === "arrived")).toHaveLength(1);
      s = r.state;
      line.push(kindsOf(s).indexOf("delve_tor"));
    }
    expect(line).toEqual([1, 2, 3]);
    const second = read(s, game).enc.enemies[1]!;
    const heavy = weightOf(game, s.run, WOLF, 3);
    expect([second.maxHp, (second.statuses as Record<string, number>)["rise"]]).toEqual([heavy.hp, heavy.rise]);
    expect(viewOf(s).told).toEqual([]);
  });

  it("they wait past the act's other fights, and none waits past the act", () => {
    const run: NoiseRun = { act: 1, count: 0, waits: [wolf(1)] };
    const plain = enter(2, run);
    expect(viewOf(plain).told).toEqual([]);
    expect(runOf(plain).waits).toEqual([wolf(1)]);
    const next = cloneState(plain).run;
    expect(waitsView(game, next).map((a) => [a.name, a.hp])).toEqual([["Starving Wolf", weightOf(game, next, WOLF, 1).hp]]);
    next.act = 2;
    expect(waitsView(game, next)).toEqual([]);
    expect(viewOf(enter(14, { act: 2, count: 0, waits: [] })).told).toEqual([]);
  });

  it("the page says who goes on ahead, and with whom; past the boss's own fight there is nobody to wait with", () => {
    expect(viewOf(enter(2, { act: 1, count: 0 })).ahead).toBe("the Great Tor");
    expect(viewOf(enter(7, { act: 1, count: 0 })).ahead).toBeNull();
  });

  it("a test player pays for each at a won fight's leaf what it costs standing, and nothing in the boss's own", () => {
    const s = told(enter(2, { act: 1, count: 0 }), 1);
    expect(valueWon(s)).toBe(0 - arrivalCost(game, s.run, WOLF, 1));
    const full = told(enter(2, { act: 1, count: 0, waits: [wolf(1), wolf(1), wolf(1)] }), 1);
    expect(valueWon(full)).toBeCloseTo(arrivalCost(game, s.run, WOLF, 1) - arrivalCost(game, s.run, WOLF, 2));
    expect(valueWon(told(enter(7, { act: 1, count: 0 }), 1)) + 0).toBe(0);
  });

  it("a run saved before anybody waited goes on: its boss's fight opens with nobody told", () => {
    const s = enter(7, { act: 1, count: 0 });
    expect(viewOf(s).told).toEqual([]);
    expect(kindsOf(work(s, "", game).state)).toEqual(["delve_tor"]);
  });
});
