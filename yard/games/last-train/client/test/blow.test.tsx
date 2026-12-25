// How a blow is told and drawn (beats.tsx, blow.ts, rail/): its size, what it does to the train, and what is lost to it.
// The cue table is laid out by the shell's own timeline over real steps of the engine; the train's own drawing is stepped
// as the stage steps it. What it looks like is looked at (tools/film), not tested.
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/blow.test.tsx --maxWorkers 1

import { Container, Texture } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { ActionKey, Beat, FigureId } from "../../../../packages/shell/src/game.ts";
import type { Laid } from "../../../../packages/shell/src/stage/timeline.ts";
import { Director } from "../../../../packages/shell/src/stage/director.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import { card } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { at } from "../../mechanics/types.ts";
import { between, inFight } from "../../test/helpers/road-stops.ts";
import { edit } from "../../test/helpers/train-fixture.ts";
import { aspectOf, stage } from "../art.tsx";
import { cues } from "../beats.tsx";
import { ROPES_MS, platesFor, sizeOf, weightOf } from "../blow.ts";
import { engine } from "../engine.tsx";
import { trainLayout } from "../layout.tsx";
import { shapesOf } from "../rail/broken.ts";
import { Lost } from "../rail/lost.ts";
import { Marks } from "../rail/marks.ts";
import { Travel } from "../rail/travel.ts";
import { Ride } from "../rail/ride.ts";
import { figuresOf } from "../scene.tsx";
import type { LtState, Shape } from "../shape.tsx";
import { ART, FIG, ZONE } from "../shape.tsx";
import { DRAW } from "../skin.tsx";

type Set = { readonly heat?: number; readonly foes?: readonly number[]; readonly fittings?: readonly FittingKey[] };
/** Two dogs beside the train with these cards coupled, the first of them the front carriage. */
const dogs = (cars: readonly CardKey[], o: Set = {}): LtState => beside("a1_heelers", 1, cars, o);
/** The same with the foes of any fight. */
function beside(key: FightKey, act: 1 | 2 | 3, cars: readonly CardKey[], o: Set = {}): LtState {
  let s: GameState = inFight(between({ act, seed: 1, money: 20, cards: cars, fittings: o.fittings ?? [] }), key);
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
        // What her Block took of it is told with it.
        expect(hits(taken).map((h) => h.who).filter((x) => x !== FIG.hero)).toEqual([who]);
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

describe("a rope thrown at the train", () => {
  // Regression (a stranger's film, 2026-12-25): the second of three Outriders rode out over the first and threw standing on his back.
  it("leaves none of the three on another: each stays behind the one before him all through the turn", () => {
    const page = boxFor({ w: 1728, h: 934 }, "desk", true);
    if (!page.ok) throw new Error("no page of this size");
    const foes = [1, 2, 3].map((uid) => ({ uid, kind: "outrider", place: { at: "alongside" } as const }));
    const l = trainLayout(page.box, { flatcars: 4, cars: { "1": ART.car("headbutt"), "2": ART.car("brace") }, foes }, aspectOf);
    const d = new Director({ poses: stage.poses, looks: stage.looks, pictured: () => true });
    d.place({ rect: l.stage, backdrop: "bg/low_country/line", figures: figuresOf(l, foes), acting: null, bandTop: l.bandTop }, 0);
    const laid = laidBy(beside("a3_outriders", 3, ["headbutt", "brace"]), "endTurn:");
    for (const c of laid) for (const b of c.beats) d.beat(b, c.at, c.dur);
    const threw = laid.flatMap((c) => c.beats.filter((b) => b.beat === "attack" && b.who.startsWith("e")).map(() => c.at));
    expect(threw).toHaveLength(3);
    for (let t = threw[0]!; t < laid.at(-1)!.at; t += 20) {
      const [first, second, third] = foes.map((f) => d.sampleOf(d.rigs.get(FIG.foe(f.uid))!, t, { now: t, reduced: false, idles: false, level: "light", scale: 1 }).x);
      expect(first!, `${t} ms`).toBeLessThan(second!);
      expect(second!, `${t} ms`).toBeLessThan(third!);
    }
  });

  // Regression (the same film): what a carriage left of the blow burst on her cab with his rope gone and he nearly home, for the
  // carriage had its whole time first, and then the hits of a fitting that hears it go.
  it("brings Daisy what the carriage it tears off leaves of the blow while the rope is still out", () => {
    let s = beside("a3_outriders", 3, ["headbutt", "coal_shovel"], { fittings: ["long_siding"] });
    const late = [0, 1].flatMap(() => {
      const laid = laidBy(s, "endTurn:");
      const r = engine.step(s, "endTurn:" as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
      const left = laid.find((c) => c.cue.t === "event" && c.cue.event.e === "through");
      return left === undefined ? [] : [left.at - laid.filter((c) => c.at < left.at && cue(c, "torn") !== undefined).at(-1)!.at];
    });
    expect(late.length).toBeGreaterThan(0);
    for (const ms of late) expect(ms).toBeLessThan(ROPES_MS);
  });
});

describe("a blow her Block holds in part", () => {
  const blocked = (s: LtState, block: number): LtState => ({ ...s, inner: edit(s.inner, (es) => void (es.enc.player.block = block), game) });

  it("says what Block held of it beside what went through, in one beat", () => {
    const laid = laidBy(blocked(dogs([]), 2), "endTurn:");
    const [first] = laid.flatMap(hits).filter((h) => h.who === FIG.hero);
    expect(first).toMatchObject({ blocked: false, held: 2 });
    expect(first!.amount).toBeGreaterThan(0);
  });

  // Regression (filmed, 2026-12-24): the plates burst 200 ms before the dog that broke them had jumped at the carriage.
  it("breaks it as the bite lands on the carriage, in one cue, and not before", () => {
    let s = dogs(["brace", "headbutt"]);
    for (let i = 0; i < 3; i++) {
      s = blocked(s, 1);
      const laid = laidBy(s, "endTurn:");
      const bite = laid.find((c) => hits(c).some((h) => h.who.startsWith("car:")));
      // Only where his is the first blow does Block still stand.
      if (bite !== undefined && hits(bite).length === 2) {
        const [held, bitten] = hits(bite);
        expect(held).toMatchObject({ who: FIG.hero, amount: 1, blocked: true });
        expect(cue(bite, "torn")!.who).toBe(bitten!.who);
        // The page has her Block until then, and not after: what is folded in at the bite is laid at its own moment.
        const last = (t: number) => laid.filter((c) => c.at < t).at(-1)!.view.inner.encounter!.block;
        expect([last(bite.at), last(bite.at + 1)]).toEqual([1, 0]);
        expect(laid.filter((c) => c.at < bite.at).flatMap(hits)).toEqual([]);
        return;
      }
      const r = engine.step(s, "endTurn:" as ActionKey);
      if (!r.ok) throw new Error(r.reason);
      s = r.state;
    }
    throw new Error("no carriage was bitten through Block in three turns");
  });
});

describe("a carriage torn off", () => {
  const at = { id: "car:1", art: "vehicle/car_brace", x: 600, y: 500, w: 280, h: 100, turn: 0 } as const;

  // Regressions (filmed, 2026-12-24): it rode on beside the train on its roof for more than a second, over the next foe's
  // blow; and it broke behind the Sawyer who cut it off, who hid the break.
  it("breaks before whoever took it, goes over behind the train, and nothing of it is left to see half a second after the blow", () => {
    const part = (x: number, y: number, w: number, h: number) => ({ texture: Texture.EMPTY, x, y, w, h });
    const outline = { long: 1120, deck: 200, tops: new Float32Array(49).fill(400) };
    const lost = new Lost({ of: () => outline, load: async () => {} } as never, new Marks());
    (lost as unknown as { cuts: Map<unknown, unknown> }).cuts.set(outline, { k: 1, wreck: part(560, 200, 1120, 400), pieces: [part(300, 100, 300, 200), part(800, 100, 300, 200)] });
    const sinks = lost.back.children[1] as Container;
    const before = lost.front.children;
    lost.torn(at, 1000, DRAW.white, () => 0, 1);
    lost.draw(1001, true);
    expect([before.map((c) => c.visible), sinks.children.length]).toEqual([[true, true, true], 0]);
    lost.draw(1150, true);
    expect(before).toHaveLength(3);
    expect(Math.min(...before.map((c) => c.y))).toBeLessThan(at.y - 1.3 * at.h);
    lost.draw(1320, true);
    expect([before.length, sinks.children.length, sinks.visible]).toEqual([0, 3, true]);
    lost.draw(1500, true);
    expect([before.length, sinks.children.length]).toEqual([0, 0]);
  });

  // Regression (a film, 2026-12-24): the one on the crane's hook was gone in one frame as the crane went over.
  it("falls off the hook of a crane that is felled, jumps once, and goes by with the wreck", () => {
    const art = { texture: { width: 1200, height: 500 }, left: 40, right: 1160, top: 60, bottom: 460 };
    const lost = new Lost({ of: () => ({ art, long: 1120, deck: 200, tops: new Float32Array(49).fill(400) }), load: async () => {} } as never, new Marks());
    const crane = "e2" as FigureId;
    lost.holds({ [crane]: ["vehicle/car_brace"] }, false);
    const layer = new Container();
    const hangs = (pose: string) => lost.dress(crane, { art: "enemy/hook_car", pose, w: 400, h: 220 }, layer, 0, true, 0);
    hangs("idle");
    let way = 0;
    lost.lets(crane, 1000, 400, 700, () => way, 1);
    lost.draw(990, true);
    // Struck, its hook is flung up for the frame before it goes.
    hangs("hit");
    const [load] = lost.front.children;
    expect(load!.visible).toBe(false);
    const ys: number[] = [];
    for (let t = 1000; t < 1700; t += 10) {
      lost.draw(t, true);
      ys.push(load!.y);
    }
    // It comes off where it hung, not in one step.
    const steps = ys.slice(1).map((y, i) => Math.abs(y - ys[i]!));
    expect(ys[0]).toBeGreaterThan(0.77 * 220);
    expect(Math.max(...steps)).toBeLessThan(15);
    const lies = ys.at(-1)!;
    expect(lies).toBeGreaterThan(330);
    expect(Math.max(...ys)).toBeLessThanOrEqual(400);
    const lands = ys.findIndex((y) => y >= lies - 4);
    expect(Math.min(...ys.slice(lands))).toBeLessThan(lies - 8);
    const x = load!.x;
    way = 200;
    lost.draw(1710, true);
    expect(load!.x).toBeCloseTo(x + 200, 0);
    way = 2000;
    lost.draw(1720, true);
    expect(lost.front.children).toHaveLength(0);
  });

  it("breaks into a few pieces from one end of what it carries to the other, and leaves its deck", () => {
    // A load from a quarter to three quarters of its length on a deck 200 high, and a deck with nothing on it.
    const tops = (from: number, to: number) => Float32Array.from({ length: 49 }, (_, i) => (i / 48 >= from && i / 48 <= to ? 400 : 200));
    const loaded = shapesOf({ long: 1000, deck: 200, tops: tops(0.25, 0.75) });
    expect(loaded.length).toBeGreaterThanOrEqual(3);
    const [xs, ys] = [loaded.flat().map(([x]) => x), loaded.flat().map(([, y]) => y)];
    expect(Math.min(...xs)).toBeGreaterThan(180);
    expect(Math.max(...xs)).toBeLessThan(820);
    expect(Math.max(...ys)).toBeLessThan(260);
    expect(shapesOf({ long: 1000, deck: 200, tops: tops(2, 2) }).length).toBeGreaterThanOrEqual(3);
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
