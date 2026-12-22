// Who waits with the act's boss (2026-12-22; dig on; mechanics/noise/waits.ts), in the pack's own acts: what one more
// does, when he comes in and where he stands, what he costs the test players, and that a run saved before him goes on.

import { describe, expect, it } from "vitest";
import type { ActNo, EncSim, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, observe, startEncounter } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { NoiseView } from "../mechanics/noise/index.ts";
import { actSends, arrivalCost, noise, oneMore, oneMoreWords, sendAhead, waitsView, weightOf } from "../mechanics/noise/index.ts";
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
  it("one waits, and each after makes him come a level heavier instead", () => {
    expect(joined(null, [wolf(2)])).toEqual(wolf(2));
    expect(joined(wolf(2), [wolf(1), wolf(3)])).toEqual(wolf(4));
    expect(joined(null, [])).toBeNull();
    expect(joined({ kind: "delve_eel", level: 1 }, [{ kind: "delve_crawler", level: 1 }])).toEqual({ kind: "delve_eel", level: 2 });
  });

  it("one she dug on for makes him no heavier but by its health, and what a fight's noise told adds a level to that", () => {
    const dug = { ...wolf(1), more: 25 };
    expect(joined(null, [dug])).toEqual(dug);
    expect(joined(dug, [{ ...wolf(1), more: 35 }], 0)).toEqual({ ...wolf(1), more: 60 });
    expect(joined(dug, [wolf(1)])).toEqual({ ...wolf(2), more: 25 });
    const run = enter(2, { act: 1, count: 0 }).run;
    expect(weightOf(game, run, WOLF, 2, 25)).toEqual({ hp: weightOf(game, run, WOLF, 2).hp + 25, rise: weightOf(game, run, WOLF, 2).rise });
  });

  it("the boss's fight shows him from its first turn, and he steps in front of the boss as turn 2 starts, as heavy as he waited", () => {
    const s = enter(7, { act: 1, count: 0, waits: wolf(3) });
    expect(NOISE_TUNING.waitTurn).toBe(2);
    expect(viewOf(s).told.map((a) => [a.kind, a.level, a.soonest, a.latest, a.waited])).toEqual([[WOLF, 3, 1, 1, "boss"]]);
    expect(kindsOf(s)).toEqual(["delve_tor"]);
    const then = work(s, "", game).state;
    expect(kindsOf(then)).toEqual([WOLF, "delve_tor"]);
    const front = read(then, game).enc.enemies[0]!;
    const heavy = weightOf(game, then.run, WOLF, 3);
    expect([front.maxHp, (front.statuses as Record<string, number>)["rise"]]).toEqual([heavy.hp, heavy.rise]);
    expect(viewOf(then).told).toEqual([]);
  });

  it("he waits past the act's other fights, and never past the act", () => {
    const plain = enter(2, { act: 1, count: 0, waits: wolf(1) });
    expect(viewOf(plain).told).toEqual([]);
    expect(runOf(plain).waits).toEqual(wolf(1));
    const next = cloneState(plain).run;
    expect(waitsView(game, next)).toMatchObject({ name: "Starving Wolf", hp: weightOf(game, next, WOLF, 1).hp });
    next.act = 2;
    expect(waitsView(game, next)).toBeNull();
  });

  it("the page says who goes on ahead, and with whom; past the boss's own fight there is nobody to wait with", () => {
    expect(viewOf(enter(2, { act: 1, count: 0 })).ahead).toBe("the Great Tor");
    expect(viewOf(enter(7, { act: 1, count: 0 })).ahead).toBeNull();
  });

  it("a test player pays for him at a won fight's leaf what he costs standing, for a level more the difference, and nothing in the boss's own", () => {
    const s = told(enter(2, { act: 1, count: 0 }), 1);
    expect(valueWon(s)).toBe(0 - arrivalCost(game, s.run, WOLF, 1));
    const more = told(enter(2, { act: 1, count: 0, waits: wolf(1) }), 1);
    expect(valueWon(more)).toBeCloseTo(arrivalCost(game, s.run, WOLF, 1) - arrivalCost(game, s.run, WOLF, 2));
    expect(valueWon(told(enter(7, { act: 1, count: 0 }), 1)) + 0).toBe(0);
  });

  it("one woken between fights waits in the next fight's room: shown from its first turn, in as turn 2 starts, and gone from the run once it is won", () => {
    const run = cloneState(enter(2, { act: 1, count: 5, waits: wolf(2) })).run;
    const one = { kind: actSends(game, run), level: 1 };
    expect(oneMoreWords(game, run, oneMore(game, run, one, 2, "next"), "next")).toBe("A Starving Wolf (16 health) goes to wait in the next fight");
    sendAhead(run, one, 2, "next");
    expect(oneMoreWords(game, run, oneMore(game, run, one, 2, "next"), "next")).toBe("The Starving Wolf waiting in the next fight comes with 26 health, not 16");
    sendAhead(run, one, 2, "next");
    const held = run.mech![NOISE] as unknown as NoiseRun;
    expect(held).toEqual({ act: 1, count: 5, waits: wolf(2), next: wolf(3) });

    const s = enter(2, held);
    expect(viewOf(s).told.map((a) => [a.kind, a.level, a.soonest, a.latest, a.waited])).toEqual([[WOLF, 3, 1, 1, "next"]]);
    const before = kindsOf(s);
    const then = work(s, "", game).state;
    expect(kindsOf(then)).toEqual([...before, WOLF]);
    const es = read(then, game);
    expect(noise.run!.close!(es, es.enc.mech![NOISE]!, held as unknown as Json)).toMatchObject({ waits: wolf(2) });
    expect(noise.run!.close!(es, es.enc.mech![NOISE]!, held as unknown as Json)).not.toHaveProperty("next");
  });

  it("the next fight won before he is in sends him on to the boss; where it is the boss's own, he joins who waits there", () => {
    const held: NoiseRun = { act: 1, count: 0, next: wolf(3) };
    const es = read(enter(2, held), game);
    expect(noise.run!.close!(es, es.enc.mech![NOISE]!, held as unknown as Json)).toMatchObject({ waits: wolf(3) });
    const at = (run: NoiseRun): unknown => viewOf(enter(7, run)).told.map((a) => [a.level, a.waited]);
    expect([at(held), at({ ...held, waits: wolf(1) })]).toEqual([[[3, "boss"]], [[2, "boss"]]]);
  });

  it("each act names the kind most of its plain fights send", () => {
    expect([1, 2, 3].map((act) => actSends(game, { act: act as ActNo }))).toEqual([WOLF, "delve_crawler", "delve_hound"]);
  });

  it("a run saved before anybody waited goes on: its boss's fight opens with nobody told", () => {
    const s = enter(7, { act: 1, count: 0 });
    expect(viewOf(s).told).toEqual([]);
    expect(kindsOf(work(s, "", game).state)).toEqual(["delve_tor"]);
  });
});
