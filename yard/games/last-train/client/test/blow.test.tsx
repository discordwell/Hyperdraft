// How a blow is told and drawn (beats.tsx, blow.ts, rail/): its size, what it does to the train, and what is lost to it.
// The cue table is laid out by the shell's own timeline over real steps of the engine; the train's own drawing is stepped
// as the stage steps it. What it looks like is looked at (tools/film), not tested.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/blow.test.tsx --maxWorkers 1

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Beat } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import type { CardKey, FightKey } from "../../content/keys.ts";
import { card } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { at } from "../../mechanics/types.ts";
import { between, inFight } from "../../test/helpers/road-stops.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { cues } from "../beats.tsx";
import { platesFor, sizeOf, weightOf } from "../blow.ts";
import { engine } from "../engine.tsx";
import { Travel } from "../rail/travel.ts";
import { Ride } from "../rail/ride.ts";
import type { LtState, Shape } from "../shape.tsx";
import { FIG, ZONE } from "../shape.tsx";

/** Two dogs beside the train with these cards coupled, the first of them the front carriage. */
function dogs(cars: readonly CardKey[], o: { readonly heat?: number; readonly foes?: readonly number[]; readonly turnsTo?: string } = {}): LtState {
  let s: GameState = inFight(between({ act: 1, seed: 1, money: 99, cards: cars }), "a1_heelers" as FightKey);
  s = edit(
    s,
    (es, t) => {
      const uids = cars.map((c) => Object.values(es.run.deck).find((x) => x.card === card(c) && !Object.values(t.cars).includes(x.uid))!.uid);
      const { piles } = es.enc;
      for (const pile of ["window", "unseen", "discard", "exhausted"] as const) piles[pile] = piles[pile].filter((u) => !uids.includes(u));
      piles.hand = piles.hand.filter((h) => !uids.includes(h.uid));
      piles.exhausted = [...uids];
      t.cars = Object.fromEntries(uids.map((uid, i) => [at(i + 1), uid]));
      t.order = [...uids];
      t.flatcars = Math.max(t.flatcars, cars.length + 1);
      t.heat = o.heat ?? t.heat;
      es.run.hp = es.run.maxHp;
      o.foes?.forEach((hp, i) => (es.enc.enemies[i]!.hp = hp));
    },
    game,
  );
  return engine.pack!.enter!(s);
}

function laidBy(s: LtState, key: string): readonly Laid<Shape>[] {
  const before = engine.observe(s);
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  const after = engine.observe(r.state);
  return layoutReplay<Shape>(engine.present(s), { shown: engine.shown(r.log, before, after), panels: [] }, { engine, cues, obs: after, before, timing: { level: "light", reach: () => 0 } }, "normal").cues;
}
const hits = (c: Laid<Shape>) => c.beats.filter((b): b is Extract<Beat, { beat: "hit" }> => b.beat === "hit");
const cue = (c: Laid<Shape>, name: string) => c.beats.find((b): b is Extract<Beat, { beat: "scenery" }> => b.beat === "scenery" && b.cue.startsWith(name));

describe("a blow by its size", () => {
  it("is a scratch to 5, a hit to 14, heavy to 29, and crushing from there or where it fells; each harder than the one before", () => {
    expect([1, 5, 6, 14, 15, 29, 30, 90].map((n) => sizeOf(n))).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
    expect(sizeOf(4, true)).toBe(3);
    expect(weightOf(5)).toEqual({ light: true });
    const force = [6, 15, 30].map((n) => weightOf(n).force ?? 0);
    expect(force[0]).toBe(0);
    expect(force[1]!).toBeGreaterThan(0);
    expect(force[2]!).toBeGreaterThan(force[1]!);
    expect(weightOf(4, true).force!).toBeGreaterThan(force[1]!);
  });

  it("lands on every foe it strikes at once, with something thrown at each of them on its way before", () => {
    const laid = laidBy(dogs(["scalding_jet"], { heat: 8 }), "endTurn:");
    const lands = laid.filter((c) => hits(c).some((h) => h.who !== FIG.hero && !h.who.startsWith("car:")));
    expect(lands).toHaveLength(1);
    expect(hits(lands[0]!)).toHaveLength(2);
    const thrown = laid.find((c) => cue(c, "shot:") !== undefined)!;
    expect(thrown.beats.filter((b) => b.beat === "scenery" && b.cue.startsWith("shot:")).map((b) => (b as { who?: string }).who)).toEqual(hits(lands[0]!).map((h) => h.who));
    expect(thrown.at + thrown.dur).toBeCloseTo(lands[0]!.at, 3);
  });

  it("names each carriage whose turn is next before it comes, so the light is there first", () => {
    const laid = laidBy(dogs(["headbutt", "brace"]), "endTurn:");
    for (const n of [1, 2]) {
      const comes = laid.findIndex((c) => cue(c, "car")?.who === FIG.car(n));
      expect(comes).toBeGreaterThan(0);
      const said = laid.findIndex((c) => c.beats.some((b) => b.beat === "scenery" && b.cue === "next" && b.who === FIG.car(n)));
      expect(said, `carriage ${n}`).toBeGreaterThanOrEqual(0);
      expect(laid[said]!.at, `carriage ${n}`).toBeLessThan(laid[comes]!.at);
    }
  });
});

describe("a turn ended with nothing on the train", () => {
  // Regression (filmed, 2026-12-23): between the pull and the dog's blow nothing at all was seen or heard of the train.
  it("has each empty carriage knock, front to back, before the first foe's blow lands, and no foe wait for it", () => {
    const pull = (cars: readonly CardKey[]) => {
      const laid = laidBy(dogs(cars), "endTurn:");
      const from = laid.find((c) => c.beats.some((b) => b.beat === "sound" && b.sound === "lever.drop"))!;
      return {
        lands: laid.find((c) => hits(c).some((h) => h.who === FIG.hero))!.at - from.at,
        next: laid.find((c) => c.at > from.at)!.at - from.at,
        knocks: from.beats.flatMap((b) => (b.beat === "scenery" && b.cue === "hollow" ? [{ who: b.who, after: b.after! }] : [])),
        heard: from.beats.flatMap((b) => (b.beat === "sound" && b.sound === "train.hollow" ? [b.after] : [])),
      };
    };
    const { lands, next, knocks, heard } = pull([]);
    expect(knocks.length).toBeGreaterThan(1);
    expect(knocks.map((k) => k.who)).toEqual(knocks.map((_, i) => FIG.car(i + 1)));
    expect(heard).toEqual(knocks.map((k) => k.after));
    expect(knocks.at(-1)!.after).toBeLessThan(lands);
    // They wait for the arm to land, as they did, and for nothing more.
    expect(next).toBeLessThanOrEqual(200);
    expect(pull(["brace"]).knocks).toEqual([]);
  });
});

describe("a carriage lost", () => {
  // Regression (filmed, 2026-12-23): it stood whole for 430 ms after the bite that took it, then was gone between two frames.
  it("goes on the frame of the blow that takes it, torn off, its card with it", () => {
    let s = dogs(["brace", "headbutt"]);
    // The second turn, one of the dogs goes for the back carriage.
    for (let i = 0; i < 3; i++) {
      const laid = laidBy(s, "endTurn:");
      const taken = laid.find((c) => cue(c, "torn") !== undefined);
      if (taken !== undefined) {
        const who = cue(taken, "torn")!.who!;
        expect(hits(taken).map((h) => h.who)).toEqual([who]);
        const n = Number(who.slice(4));
        expect(taken.beats.find((b) => b.beat === "card")).toMatchObject({ from: ZONE.car(n), to: ZONE.discard });
        const left = laid.filter((c) => c.at <= taken.at).at(-1)!;
        expect(left.view.cars[String(n)]).toBeUndefined();
        expect(laid.flatMap((c) => c.beats).filter((b) => b.beat === "card" && b.from === ZONE.car(n))).toHaveLength(1);
        return;
      }
      const r = engine.step(s, "endTurn:" as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
    }
    throw new Error("no carriage was taken in three turns");
  });
});

describe("the train under a blow", () => {
  const xOf = (i: number): number => 300 + i * 210;
  const standsAt = (ride: Ride, now: number, i: number) => (ride.step(now), ride.vehicle(i === 0 ? "engine" : `car:${i}`, i, xOf(i), 200, 1));

  it("throws the engine on the frame the blow lands, then knocks down the couplings, and stands still again", () => {
    const [ride, still] = [new Ride(new Travel()), new Ride(new Travel())];
    ride.strike(1000, 0, 30, 0.02, 80);
    const off = (now: number, i: number) => Math.abs(standsAt(ride, now, i).dx - standsAt(still, now, i).dx);
    expect(off(999, 0)).toBe(0);
    expect(off(1000, 0)).toBeCloseTo(30, 3);
    expect(off(1000, 3)).toBe(0);
    expect(off(1000 + 3 * 46, 3)).toBeGreaterThan(8);
    for (const i of [0, 3]) expect(off(2300, i)).toBeLessThan(0.5);
  });

  it("brings a carriage that couples down onto its flatcar, and leaves it there", () => {
    const [ride, still] = [new Ride(new Travel()), new Ride(new Travel())];
    ride.drops("car:2", 2, 1000, 90);
    const over = (now: number) => standsAt(still, now, 2).dy - standsAt(ride, now, 2).dy;
    expect(over(1010)).toBeCloseTo(90, 0);
    expect(over(1130)).toBeGreaterThan(10);
    expect(over(1130)).toBeLessThan(80);
    expect(Math.abs(over(1190))).toBeLessThan(1);
    expect(Math.abs(over(1600))).toBeLessThan(0.5);
  });

  it("is covered by a plate for every few points of Block, and never by more than fit its side", () => {
    expect([0, 1, 5, 10, 16, 30, 99].map(platesFor)).toEqual([0, 1, 2, 4, 6, 6, 6]);
  });
});
