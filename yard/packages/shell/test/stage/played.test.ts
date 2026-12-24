// A card played out of the hand: it goes to where it acts, its first effect lands as it gets there and no sooner, and a
// moment later it goes on to its pile. Regressions (games filmed, 2026-12-23): it left the hand between one frame and the
// next and was seen nowhere; and a heavy one lay low on the foe while the blow was drawn back for, and flew off in the
// frame it landed.

import { describe, expect, it } from "vitest";
import type { Beat, CueTable, Log, Rect } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import type { Item } from "../../src/stage/fx/fx.ts";
import { Effects, poseAt } from "../../src/stage/fx/fx.ts";
import { createReplayer, layoutReplay } from "../../src/stage/timeline.ts";
import type { FxEvent, FxShape } from "./fixture.ts";
import { fixtureCues, fixtureEngine, fold, played, view } from "./fixture.ts";

const V = view([{ id: "e1" }, { id: "e2" }]);
const blow = (who = "e1", at: readonly string[] = [who]): Log<FxEvent> => [{ e: "strike", who: "hero", at, hits: at.length, swing: "blow" }, ...at.map((x): FxEvent => ({ e: "hurt", who: x, amount: 6 }))];
const guard: Log<FxEvent> = [{ e: "brace", who: "hero", n: 5 }];

/** The fixture's cues, and a beat of the game's own as the card leaves the hand. */
const with_ = (own: Beat): CueTable<FxShape> => ({ ...fixtureCues, beats: (cue, at) => (cue.t === "event" && cue.event.e === "cardMoved" && cue.event.from === "hand" ? [own] : fixtureCues.beats(cue, at)) });

function laid(log: Log<FxEvent>, o: { readonly cues?: CueTable<FxShape>; readonly plays?: number; readonly speed?: "normal" | "fast"; readonly weight?: "medium" | "heavy" } = {}) {
  const from = { ...V, weight: { ...V.weight, hero: o.weight ?? "medium" } };
  const { cues, total } = layoutReplay<FxShape>(from, { shown: log, panels: [] }, { engine: fixtureEngine, cues: o.cues ?? fixtureCues, obs: from, timing: { level: "light", reach: () => 0, plays: () => o.plays ?? 140 } }, o.speed ?? "normal");
  const when = (beat: Beat["beat"]) => cues.find((c) => c.beats.some((b) => b.beat === beat))?.at;
  const left = cues.find((c) => c.cue.t === "event" && c.cue.event.e === "cardMoved")!.at;
  return { plays: cues.find((c) => c.plays !== undefined)?.plays, when, left, total };
}

describe("a play as it is laid", () => {
  it("lands its blow as the card is there, and no later than it would have where the wind-up is longer", () => {
    expect(laid(played(7, blow()), { plays: 0 }).when("hit")).toBe(100);
    const quick = laid(played(7, blow()));
    expect(quick.when("hit")).toBe(140);
    expect(quick.plays).toEqual({ uid: 7, on: ["e1"], by: "hero", there: 140, acts: { at: 140, blow: true }, leaves: 290, to: "discard" });
    const heavy = laid(played(7, blow()), { weight: "heavy" });
    expect(heavy.when("hit")).toBe(180);
    expect(heavy.plays).toMatchObject({ there: 140, acts: { at: 180 }, leaves: 330 });
    expect(laid(played(7, blow()), { speed: "fast" }).plays).toMatchObject({ there: 70, acts: { at: 70 }, leaves: 145 });
  });

  it("goes to all a blow is aimed at, and to whom any other card acts on", () => {
    expect(laid(played(7, blow("e1", ["e1", "e2"]))).plays?.on).toEqual(["e1", "e2"]);
    expect(laid(played(7, guard, "exhausted")).plays).toEqual({ uid: 7, on: ["hero"], by: null, there: 140, acts: { at: 140, blow: false }, leaves: 290, to: "exhausted" });
    expect(laid(played(7, [{ e: "play", who: "hero", pose: "cast" }], "habits")).plays).toEqual({ uid: 7, on: [], by: "hero", there: 140, acts: null, leaves: 140, to: null });
  });

  it("lasts until the card lies in its pile", () => {
    expect(laid(played(7, guard), { plays: 0 }).total).toBe(180);
    expect(laid(played(7, guard)).total).toBe(490);
  });

  it("leaves a card that goes to a place in play to the game's own beat, at the press, and takes one to a pile for its own", () => {
    const posed: Log<FxEvent> = [{ block: "play", label: "", children: [{ e: "play", who: "hero", pose: "cast" }, { e: "cardMoved", card: 7, from: "hand", to: "resolving" }, ...guard] }];
    const into = laid(posed, { cues: with_({ beat: "card", uid: 7, from: "hand", to: "block:2" }) });
    expect(into.plays).toBeUndefined();
    expect([into.left, into.when("guard")]).toEqual([0, 140]);
    const pile = laid(played(7, blow()), { cues: with_({ beat: "card", uid: 7, from: "hand", to: "exhausted" }) });
    expect(pile.plays?.to).toBe("exhausted");
    expect([pile.left, pile.when("hit")]).toEqual([0, 140]);
  });
});

const HAND = '[data-card-uid="7"][data-card-zone="hand"]';
const LARGE = '[data-peek][data-peek-of="7"]';
const card: Rect = { x: 400, y: 700, w: 120, h: 180 };
const pile: Rect = { x: 1300, y: 780, w: 60, h: 90 };
const FIGURES: Readonly<Record<string, Rect>> = { hero: { x: 300, y: 200, w: 200, h: 400 }, e1: { x: 900, y: 300, w: 100, h: 300 }, e2: { x: 1100, y: 300, w: 100, h: 300 } };

function make(o: { readonly page?: Readonly<Record<string, Rect>>; readonly letGo?: Rect; readonly waits?: "hand"; readonly strikes?: "short"; readonly off?: true } = {}) {
  const clock = new ManualClock();
  const r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: fixtureCues, obs: () => V, motion: () => (o.off === true ? "reduced" : "full"), strict: true });
  r.reset(V);
  const page = new Map(Object.entries({ [HAND]: card, '[data-zone="discard"]': pile, ...o.page }));
  const fx = new Effects(r, clock, { locate: (s) => page.get(s) ?? null, capture: (s) => ({ copyOf: s }) as unknown as Element, level: () => (o.off === true ? "off" : "light"), letGo: () => o.letGo ?? null, stands: (who) => FIGURES[who] ?? null, plays: () => 140, ...(o.waits === undefined ? {} : { waits: o.waits }), ...(o.strikes === undefined ? {} : { strikes: o.strikes }) });
  const flat = (l: Log<FxEvent>): FxEvent[] => l.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
  const play = (log: Log<FxEvent>) => r.play({ shown: log, expected: flat(log).reduce(fold, r.view()), kind: "own", panels: [] });
  const flight = () => fx.active().find((it): it is Extract<Item, { kind: "card" }> => it.kind === "card") ?? null;
  const middle = () => {
    const it = flight();
    if (it === null) return null;
    const at = poseAt(it.keys!, fx.timeOf(it)!);
    return { x: at.x + at.w / 2, y: at.y + at.h / 2, w: at.w };
  };
  return { clock, r, fx, page, play, flight, middle };
}

describe("the played card in the air", () => {
  it("goes from the hand to where the foe is struck, small enough to see the blow past it, lies on past the blow, and goes on to its pile", () => {
    const { clock, play, fx, middle, flight } = make();
    play(played(7, blow()));
    expect(fx.flying(7)).toBe(true);
    expect(middle()).toEqual({ x: 460, y: 790, w: 120 });
    clock.advance(140);
    const struck = { x: 918, y: 432, w: 48 };
    expect(middle()).toEqual(struck);
    clock.advance(149);
    expect(middle()).toEqual(struck);
    clock.advance(200);
    expect(middle()!.x).toBeGreaterThan(1320);
    clock.advance(10);
    expect(flight()).toBeNull();
  });

  it("is held before the foe while whoever plays it winds up, and strikes with the blow", () => {
    const { clock, play, middle } = make();
    play(played(7, [{ e: "play", who: "hero", pose: "wind", hold: 400 }, ...blow()]));
    clock.advance(140);
    const held = middle()!;
    expect(held.x).toBeLessThan(900);
    expect(held.y).toBeLessThan(432);
    clock.advance(285);
    expect(middle()).toEqual(held);
    clock.advance(75);
    expect(middle()).toEqual({ x: 918, y: 432, w: 48 });
  });

  // Regression (a game filmed, 2026-12-23): it hung before the foe for as long as a long trick lasted, 1.4 s.
  it("waits raised in the hand where the game asks for it, wherever it was let go, and sets off so that it lands with the blow", () => {
    for (const letGo of [undefined, { x: 880, y: 300, w: 180, h: 270 }]) {
      const { clock, play, middle } = make({ waits: "hand", ...(letGo === undefined ? {} : { letGo }) });
      play(played(7, [{ e: "play", who: "hero", pose: "wind", hold: 400 }, ...blow()]));
      clock.advance(140);
      const raised = middle()!;
      expect([raised.x, raised.w]).toEqual([460, 120]);
      expect(raised.y).toBeLessThan(790);
      clock.advance(220);
      expect(middle()).toEqual(raised);
      clock.advance(140);
      expect(middle()).toEqual({ x: 918, y: 432, w: 48 });
    }
  });

  // Regression (films of Last Train, 2026-12-24): it lay over the foe's face and the star for 100 ms from the frame of the blow.
  it("stops short of whom it strikes where the game asks for it, one or many, and is off to its pile with the blow", () => {
    for (const at of [["e1"], ["e1", "e2"]]) {
      const { clock, play, flight, middle } = make({ strikes: "short" });
      const clear = () => middle()!.x + middle()!.w / 2 <= FIGURES["e1"]!.x + 1e-6;
      play(played(7, blow("e1", at)));
      clock.advance(140);
      expect(clear()).toBe(true);
      const there = middle()!;
      clock.advance(30);
      expect(middle()).not.toEqual(there);
      clock.advance(170);
      expect(flight()).toBeNull();
    }
    const { clock, play, middle } = make({ strikes: "short" });
    play(played(7, [{ e: "play", who: "hero", pose: "wind", hold: 400 }, ...blow()]));
    clock.advance(500);
    expect(middle()!.x + middle()!.w / 2).toBeLessThanOrEqual(900);
  });

  it("goes to the middle of all it strikes, and into whom it acts on where no pile takes it", () => {
    const all = make();
    all.play(played(7, blow("e1", ["e1", "e2"])));
    all.clock.advance(140);
    expect(all.middle()!.x).toBe(1050);
    const power = make();
    power.play(played(7, guard, "habits"));
    power.clock.advance(140);
    expect(power.flight()!.fades).toBe(290);
    power.clock.advance(349);
    expect(power.middle()).toMatchObject({ x: 400, y: 440 });
  });

  it("sets out from where it is seen: where the pointer let it go, or from the large one over the row", () => {
    const drop = make({ letGo: { x: 880, y: 300, w: 180, h: 270 } });
    drop.play(played(7, blow()));
    expect(drop.middle()).toEqual({ x: 970, y: 435, w: 180 });
    const large = make({ page: { [LARGE]: { x: 350, y: 500, w: 220, h: 330 } } });
    large.play(played(7, blow()));
    expect(large.middle()).toEqual({ x: 460, y: 665, w: 220 });
    expect(large.flight()!.clone).toEqual({ copyOf: LARGE });
  });

  it("goes on to its pile where the next action cuts its replay short, and a skip to the end clears it", () => {
    const { clock, r, fx, play, middle, flight } = make();
    play(played(7, blow()));
    clock.advance(350);
    const at = middle()!;
    fx.flyOn();
    r.finish();
    play([{ e: "brace", who: "hero", n: 5 }]);
    expect(middle()).toEqual(at);
    expect(fx.flying(7)).toBe(false);
    clock.advance(60);
    expect(middle()!.x).toBeGreaterThan(at.x);
    clock.advance(200);
    expect(flight()).toBeNull();
    play(played(7, blow()));
    clock.advance(50);
    r.finish();
    expect(flight()).toBeNull();
  });

  it("goes back to the hand as the hand has it back, to where it stands there by then", () => {
    const { clock, play, middle, page, fx } = make();
    play(played(7, blow(), "hand"));
    page.delete(HAND);
    clock.advance(289);
    expect(middle()).toEqual({ x: 918, y: 432, w: 48 });
    page.set(HAND, { ...card, x: 700 });
    clock.advance(200);
    expect(middle()!.x).toBeCloseTo(760, -1);
    expect(fx.flying(7)).toBe(true);
    clock.advance(2);
    expect(fx.flying(7)).toBe(false);
  });

  it("does not fly with no motion, and holds nothing up", () => {
    const { play, flight, r } = make({ off: true });
    play(played(7, guard));
    expect(flight()).toBeNull();
    expect(r.progress()?.total).toBe(240);
  });
});
