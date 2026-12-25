// The effects over the page, from beats on a real replayer: a card flies from where it is drawn to the zone it goes to,
// and a card drawn from a pile flies from the pile to its place once its place is drawn; a blow's number pops from its
// victim's plate, a status's stamp lands on the plate; all of it on the replay's clock, so nothing is drawn at Instant,
// a skip to the end clears it, and nothing stays once the replay has ended. At motion off nothing flies and a number is
// a mark that stands still.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { DrawnAt, Log, MotionLevel, Rect } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import type { Locate } from "../../src/stage/fx/fx.ts";
import { Effects, poseAt } from "../../src/stage/fx/fx.ts";
import { FxLayer, popText } from "../../src/stage/fx/FxLayer.tsx";
import type { NumberSaid, NumberStands } from "../../src/stage/fx/numbers.ts";
import { createReplayer } from "../../src/stage/timeline.ts";
import type { FxEvent, FxShape } from "./fixture.ts";
import { act, fixtureCues, fixtureEngine, fold, view } from "./fixture.ts";

const V = view([{ id: "e1" }]);

/** The page as the overlay finds it: a card in the hand, the piles, and a plate under each figure. */
const PAGE: Readonly<Record<string, Rect>> = {
  '[data-card-uid="7"][data-card-zone="hand"]': { x: 400, y: 700, w: 120, h: 180 },
  '[data-zone="discard"]': { x: 1300, y: 780, w: 60, h: 90 },
  '[data-zone="draw"]': { x: 20, y: 780, w: 60, h: 90 },
  '[data-plate-of="hero"]': { x: 330, y: 610, w: 140, h: 24 },
  '[data-plate-of="e1"]': { x: 830, y: 610, w: 140, h: 24 },
};

function make(speed: "normal" | "instant" = "normal", level: MotionLevel = "light", letGo?: (uid: number) => Rect | null, drawn?: () => readonly number[]) {
  const clock = new ManualClock();
  const r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: fixtureCues, obs: () => V, motion: () => (level === "off" ? "reduced" : "full"), strict: true });
  r.reset(V);
  r.setSpeed(speed);
  // The page as it stands now: a test draws a card's place after its cue, as the page draws it after the fold.
  const page = new Map(Object.entries(PAGE));
  const locate: Locate = (s) => page.get(s) ?? null;
  const fx = new Effects(r, clock, { locate, capture: (s) => (page.has(s) ? ({ copyOf: s } as unknown as Element) : null), level: () => level, ...(letGo === undefined ? {} : { letGo }), ...(drawn === undefined ? {} : { drawn }) });
  const play = (log: Log<FxEvent>) => {
    const flat = (l: Log<FxEvent>): FxEvent[] => l.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
    r.play({ shown: log, expected: flat(log).reduce(fold, r.view()), kind: "other", panels: [] });
  };
  return { clock, r, fx, play, page };
}

describe("the effects layer", () => {
  it("starts a figure's number where the page says its numbers are born, and over its plate where it says nothing", () => {
    const born = (at?: Rect) => {
      const { fx, play, page } = make();
      if (at !== undefined) page.set('[data-numbers-of="e1"]', at);
      play([{ e: "hurt", who: "e1", amount: 4 }]);
      const pop = fx.active().find((it) => it.kind === "pop");
      return pop?.kind === "pop" ? pop.at : null;
    };
    expect(born()).toEqual({ x: 900, y: 610 });
    expect(born({ x: 700, y: 400, w: 200, h: 90 })).toEqual({ x: 800, y: 400 });
  });

  it("lets a game's own number stand its time out after its replay is over, beside those that stand, until the page turns", () => {
    const clock = new ManualClock(), r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: fixtureCues, obs: () => V, motion: () => "full", strict: true });
    r.reset(V);
    r.setSpeed("normal");
    let page = "fight";
    const taken: number[] = [];
    const place = (said: NumberSaid, there: readonly Rect[]): Rect | null => (taken.push(there.length), said.n <= 0 ? null : { x: 10 + 50 * there.length, y: 10, w: 40, h: 20 });
    const fx = new Effects(r, clock, { locate: (s) => PAGE[s] ?? null, capture: () => null, numbers: { stands: 5000, place }, page: () => page });
    const log: Log<FxEvent> = [{ e: "hurt", who: "e1", amount: 4 }, { e: "hurt", who: "e1", amount: 3 }];
    r.play({ shown: log, expected: log.flatMap((x) => ("children" in x ? [] : [x])).reduce(fold, r.view()), kind: "other", panels: [] });
    for (let i = 0; i < 400 && r.busy(); i++) clock.advance(10);
    clock.advance(10);
    expect(r.busy()).toBe(false);
    expect(taken).toEqual([0, 1]);
    expect(fx.active().map((it) => (it.kind === "pop" ? it.own?.r.x : null))).toEqual([10, 60]);
    page = "reward";
    expect(fx.active()).toEqual([]);
    page = "fight";
    for (let i = 0; i < 500; i++) clock.advance(10);
    expect(fx.active()).toEqual([]);
  });

  // Regression (filmed, 2026-12-24): where a figure had no room for a second number it went to the next free place, and a boss's
  // -284 stood over the player.
  it("tells a game whose number stands where, and lets the next one of a figure take the place of the one it covers", () => {
    const seen = (at: (n: number, there: readonly NumberStands[]) => number) => {
      const clock = new ManualClock(), r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: fixtureCues, obs: () => V, motion: () => "full", strict: true }), whose: string[][] = [];
      r.reset(V);
      r.setSpeed("normal");
      const fx = new Effects(r, clock, { locate: (s) => PAGE[s] ?? null, capture: () => null, numbers: { stands: 5000, place: (said, there) => (whose.push(there.map((t) => `${t.who} ${t.of}`)), { x: 10, y: at(said.n, there), w: 40, h: 20 }) }, page: () => "fight" });
      for (const amount of [4, 3]) {
        const log: Log<FxEvent> = [{ e: "hurt", who: "e1", amount }];
        r.play({ shown: log, expected: log.flatMap((x) => ("children" in x ? [] : [x])).reduce(fold, r.view()), kind: "other", panels: [] });
        for (let i = 0; i < 400 && r.busy(); i++) clock.advance(10);
        clock.advance(10);
      }
      return { whose, stand: fx.active().map((it) => (it.kind === "pop" ? it.n : null)) };
    };
    expect(seen((_, there) => 100 - 25 * there.length)).toEqual({ whose: [[], ["e1 hit"]], stand: [4, 3] });
    expect(seen(() => 100).stand).toEqual([3]);
  });

  it("flies a card from where it is drawn to the zone it goes to, landing on the cue's end, scaled to fit", () => {
    const { clock, fx, play } = make();
    play([{ e: "move", uid: 7, from: "hand", to: "discard" }, { e: "hurt", who: "e1", amount: 1 }]);
    const card = fx.active().find((it) => it.kind === "card");
    if (card?.kind !== "card" || card.keys === null) throw new Error("no card in flight");
    expect(poseAt(card.keys, 0)).toEqual(PAGE['[data-card-uid="7"][data-card-zone="hand"]']);
    expect(card.clone).toEqual({ copyOf: '[data-card-uid="7"][data-card-zone="hand"]' });
    expect(fx.flying(7)).toBe(true);
    const end = poseAt(card.keys, card.until);
    expect(end.w).toBeLessThanOrEqual(60);
    expect(end.x + end.w / 2).toBeCloseTo(1330, 6);
    clock.advance(card.until + 1);
    expect(fx.active().some((it) => it.kind === "card")).toBe(false);
  });

  // The first lesson's hand, as his first fight begins (app/store.ts `endCoached`).
  it("drops the hand out of the picture by the page's clock, whatever replay begins meanwhile", () => {
    const { clock, fx, play, page } = make("normal", "light", undefined, () => [7]);
    fx.handDrops(300);
    page.delete('[data-card-uid="7"][data-card-zone="hand"]');
    play([{ e: "hurt", who: "e1", amount: 1 }]);
    const card = () => fx.active().find((it) => it.kind === "card");
    expect(card()).toMatchObject({ uid: 7, clone: { copyOf: '[data-card-uid="7"][data-card-zone="hand"]' } });
    // The run's own card of the same number is not hidden for it.
    expect(fx.flying(7)).toBe(false);
    clock.advance(299);
    expect(card()).toBeDefined();
    clock.advance(2);
    expect(card()).toBeUndefined();
    const { fx: still } = make("normal", "off", undefined, () => [7]);
    still.handDrops(300);
    expect(still.active()).toEqual([]);
  });

  // Regression (filmed in Last Train's first lesson, 2026-12-23): a turn taken back changed one hand for the other in a
  // single frame, and as most of its cards look alike nobody saw that they were others.
  it("takes the hand of a turn taken back into the draw pile, and brings the one it began with out of the discard pile", () => {
    const hand = (uid: number, x: number): [string, Rect] => [`[data-card-uid="${uid}"][data-card-zone="hand"]`, { x, y: 700, w: 120, h: 180 }];
    let held: readonly number[] = [7, 8];
    const { clock, fx, page } = make("normal", "light", undefined, () => held);
    page.set(...hand(8, 540));
    // 8 is in both hands, and stays.
    const turns = () => {
      held = [8, 21, 22];
      page.delete(hand(7, 0)[0]);
      page.set(...hand(21, 260));
      page.set(...hand(22, 400));
    };
    fx.handTurns(turns, 400);
    const at = (uid: number, t: number): number | null => {
      const it = fx.active().find((x) => x.kind === "card" && x.uid === uid);
      if (it?.kind !== "card") return null;
      const r = poseAt(it.keys!, t);
      return r.x + r.w / 2;
    };
    const t0 = clock.now();
    expect([at(7, t0), at(7, t0 + 400), at(8, t0)]).toEqual([460, 50, null]);
    expect([at(21, t0), at(21, t0 + 400), at(22, t0 + 400)]).toEqual([1330, 320, 460]);
    // The page hides those on their way until they are there; the one that goes is no longer its own.
    expect([7, 8, 21, 22].map((uid) => fx.flying(uid))).toEqual([false, false, true, true]);
    clock.advance(401);
    expect(fx.active()).toEqual([]);
    // Still, it is one hand and then the other; and the next step finds every card in its place.
    const still = make("normal", "off", undefined, () => [7]);
    still.fx.handTurns(() => undefined, 400);
    expect(still.fx.active()).toEqual([]);
  });

  // Regression (the Beast's scare looked at frame by frame, 2026-12-23): a card dragged onto a thing and let go was in the
  // hand again the same moment, and flew from there.
  it("flies a card a drop plays from where the pointer let it go", () => {
    const { fx, play } = make("normal", "light", (uid) => (uid === 7 ? { x: 880, y: 300, w: 140, h: 200 } : null));
    play([{ e: "move", uid: 7, from: "hand", to: "discard" }, { e: "hurt", who: "e1", amount: 1 }]);
    const card = fx.active().find((it) => it.kind === "card");
    if (card?.kind !== "card" || card.keys === null) throw new Error("no card in flight");
    expect(poseAt(card.keys, 0)).toEqual({ x: 890, y: 310, w: 120, h: 180 });
  });

  // The X5 check, 2026-12-08: a card drawn from the pile appeared in the hand with no flight (and the overlay was drawn
  // nowhere). It waits for its place in the hand to be drawn, then flies there from the pile, hidden in place till it lands.
  it("flies a card drawn from the pile to its place in the hand, once its place is drawn", () => {
    const { clock, fx, play, page } = make();
    play([{ e: "move", uid: 9, from: "draw", to: "hand" }, { e: "hurt", who: "e1", amount: 1 }]);
    const waiting = fx.active().find((it) => it.kind === "card");
    expect(waiting).toMatchObject({ uid: 9, keys: null });
    expect(fx.flying(9)).toBe(true);
    // The page draws the step: the card's place in the hand.
    const place = { x: 560, y: 700, w: 120, h: 180 };
    page.set('[data-card-uid="9"][data-card-zone="hand"]', place);
    clock.advance(16);
    const card = fx.active().find((it) => it.kind === "card");
    if (card?.kind !== "card" || card.keys === null) throw new Error("the card did not take off");
    const from = poseAt(card.keys, card.keys[0]!.t);
    expect(from.x + from.w / 2).toBeCloseTo(50, 6);
    expect(from.w).toBeLessThanOrEqual(60);
    expect(poseAt(card.keys, card.until)).toEqual(place);
    expect(card.clone).toEqual({ copyOf: '[data-card-uid="9"][data-card-zone="hand"]' });
    clock.advance(card.until + 1);
    expect(fx.flying(9)).toBe(false);
  });

  // Pelagic's first ten minutes as film, 2026-12-24: a drawn card, face up and nearly home, lay on its back again as the
  // next card made the row close up.
  it("keeps a drawn card face up once it is turned, though its place in the hand moves on its way", () => {
    const { clock, fx, play, page } = make();
    play([{ e: "move", uid: 9, from: "draw", to: "hand", turns: true }, { e: "hurt", who: "e1", amount: 1 }]);
    const at = '[data-card-uid="9"][data-card-zone="hand"]', place = { x: 560, y: 700, w: 120, h: 180 };
    page.set(at, place);
    clock.advance(16);
    const card = fx.active().find((it) => it.kind === "card");
    if (card?.kind !== "card" || card.keys === null) throw new Error("the card did not take off");
    const face = () => /data-fx-face="(\w+)"/.exec(renderToStaticMarkup(createElement(FxLayer, { fx, glyphs: {} } as never)))?.[1];
    expect(face()).toBe("down");
    clock.advance((card.until - card.goes) * 0.75);
    expect(face()).toBe("up");
    page.set(at, { ...place, x: 500 });
    clock.advance(16);
    expect(fx.flying(9)).toBe(true);
    expect(face()).toBe("up");
  });

  // The X5b check, 2026-12-08, played by mouse on a loaded machine: at a fight's start the first two cards drawn came
  // into the hand with no flight, every time. A long frame ended their cues before the hand drew them, and a waiting
  // card was dropped with its cue. It waits as long as its place takes, hidden in place, and then flies from the pile.
  it("flies a drawn card from the pile even when its place is drawn only after its cue has ended", () => {
    const { clock, fx, play, page } = make();
    play([{ e: "move", uid: 9, from: "draw", to: "hand" }, { e: "hurt", who: "e1", amount: 1 }, { e: "hurt", who: "e1", amount: 1 }, { e: "hurt", who: "e1", amount: 1 }]);
    const waiting = fx.active().find((it) => it.kind === "card");
    if (waiting?.kind !== "card") throw new Error("no card waiting");
    // One long frame: the cue is over and the hand has not drawn the card yet.
    clock.advance(waiting.until + 40);
    expect(fx.flying(9), "still hidden in place, waiting").toBe(true);
    const place = { x: 560, y: 700, w: 120, h: 180 };
    page.set('[data-card-uid="9"][data-card-zone="hand"]', place);
    clock.advance(16);
    const card = fx.active().find((it) => it.kind === "card");
    if (card?.kind !== "card" || card.keys === null) throw new Error("the card never took off");
    const from = poseAt(card.keys, card.keys[0]!.t);
    expect(from.x + from.w / 2, "it starts at the pile").toBeCloseTo(50, 6);
    expect(card.until).toBeGreaterThan(waiting.until + 40);
    expect(fx.flying(9)).toBe(true);
    clock.advance(card.until - card.keys[0]!.t + 1);
    expect(fx.flying(9)).toBe(false);
  });

  // Filmed 2026-12-23: a hand put away at a turn's end was laid out anew for each card that left, so the ones still to go
  // grew and slid while they waited.
  it("keeps a hand that is put away card by card as it stood, each going at its own time", () => {
    const { clock, fx, play, page } = make();
    const at = (n: number): Rect => ({ x: 400 + 130 * n, y: 700, w: 120, h: 180 });
    for (const n of [0, 1, 2]) page.set(`[data-card-uid="${7 + n}"][data-card-zone="hand"]`, at(n));
    play([7, 8, 9].map((uid) => ({ e: "move", uid, from: "hand", to: "discard" }) as const));
    const cards = () => fx.active().flatMap((it) => (it.kind === "card" ? [it] : []));
    expect(cards().map((c) => c.uid)).toEqual([7, 8, 9]);
    // The page has the two that are left in the middle, larger; they are still seen where they stood.
    page.delete('[data-card-uid="7"][data-card-zone="hand"]');
    for (const n of [1, 2]) page.set(`[data-card-uid="${7 + n}"][data-card-zone="hand"]`, { x: 300 + 200 * n, y: 680, w: 150, h: 210 });
    clock.advance(16);
    expect(cards().slice(1).map((c) => poseAt(c.keys!, fx.now()!))).toEqual([at(1), at(2)]);
    const goes = cards().map((c) => c.goes);
    expect(goes[1]! - goes[0]!).toBe(90);
    expect(goes[2]! - goes[1]!).toBe(90);
    clock.advance(goes[1]! + 40 - fx.now()!);
    // The second is on its way, the third still stands, and no card is drawn twice.
    expect(poseAt(cards().find((c) => c.uid === 8)!.keys!, fx.now()!).x).toBeGreaterThan(at(1).x);
    expect(poseAt(cards().find((c) => c.uid === 9)!.keys!, fx.now()!)).toEqual(at(2));
    expect(new Set(cards().map((c) => c.uid)).size).toBe(cards().length);
  });

  it("turns a card on its way into the hand to where its place is now, from where it is seen", () => {
    const { clock, fx, play, page } = make();
    const place = '[data-card-uid="9"][data-card-zone="hand"]';
    play([{ e: "move", uid: 9, from: "draw", to: "hand" }, { e: "hurt", who: "e1", amount: 1 }, { e: "hurt", who: "e1", amount: 1 }]);
    page.set(place, { x: 560, y: 700, w: 120, h: 180 });
    clock.advance(16);
    clock.advance(80);
    const card = () => {
      const it = fx.active().find((x) => x.kind === "card");
      if (it?.kind !== "card" || it.keys === null) throw new Error("no card in flight");
      return it;
    };
    const seen = poseAt(card().keys!, fx.now()!);
    // The next card drawn makes the row close up.
    const moved = { x: 500, y: 700, w: 120, h: 180 };
    page.set(place, moved);
    clock.advance(1);
    expect(Math.abs(poseAt(card().keys!, fx.now()!).x - seen.x)).toBeLessThan(6);
    expect(poseAt(card().keys!, card().until)).toEqual(moved);
  });

  it("at motion off flies nothing, and a blow's number is a mark that does not move while it stands", () => {
    const at = (level: MotionLevel) => {
      const m = make("normal", level);
      m.play([{ e: "move", uid: 7, from: "hand", to: "discard" }, ...act("e1", "hero", { amount: 6 })]);
      const cards = m.fx.active().filter((it) => it.kind === "card").length;
      const tops: string[] = [];
      for (let i = 0; i < 80; i++) {
        m.clock.advance(16);
        const markup = renderToStaticMarkup(createElement(FxLayer, { fx: m.fx, glyphs: {} }));
        const pop = /<div data-fx="pop"[^>]*style="([^"]*)"/.exec(markup);
        if (pop !== null) tops.push(pop[1]!);
      }
      return { cards, tops };
    };
    const off = at("off");
    expect(off.cards).toBe(0);
    expect(off.tops.length).toBeGreaterThan(1);
    expect(new Set(off.tops).size, "the mark at off neither moves nor fades").toBe(1);
    const light = at("light");
    expect(light.cards).toBe(1);
    expect(light.tops.length).toBeGreaterThan(1);
    expect(new Set(light.tops).size, "the number pops at light").toBeGreaterThan(1);
  });

  it("stamps a status where a figure's numbers are born, and on its plate where that is off the page or not said", () => {
    const stamped = (at?: Rect) => {
      const { fx, play, page } = make();
      if (at !== undefined) page.set('[data-numbers-of="e1"]', at);
      play([{ e: "mark", who: "e1", glyph: "mark", n: 2 }]);
      const stamp = fx.active().find((it) => it.kind === "stamp");
      return stamp?.kind === "stamp" ? stamp.at : null;
    };
    const chest = { x: 700, y: 400, w: 200, h: 1 };
    expect(stamped()).toEqual(PAGE['[data-plate-of="e1"]']);
    expect(stamped(chest)).toEqual(chest);
    expect(stamped({ ...chest, x: -4000 })).toEqual(PAGE['[data-plate-of="e1"]']);
  });

  // Regression (filmed in one game, 2026-12-24): coins shaken out of her flew past the one who stood at her, to his empty place.
  it("sends pieces to whoever takes them where he stands as they fly, not to his place", () => {
    const { clock, fx, play } = make();
    play([{ e: "mark", who: "e1", glyph: "coin", n: 3, by: "hero", pieces: 1 }]);
    const it = fx.active().find((x) => x.kind === "piece")!, left = (strays: number) => {
      const at = { x: 0, y: 0, strays } as unknown as DrawnAt;
      const markup = renderToStaticMarkup(createElement(FxLayer, { fx, glyphs: {}, drawnAt: (who: string) => (who === "e1" ? at : null) }));
      return Number(/data-fx="piece"[^>]*?left:(-?[\d.]+)px/.exec(markup)![1]);
    };
    expect(left(-400)).toBeCloseTo(left(0), 1);
    clock.advance(it.until - it.from - 1);
    expect(left(0) - left(-400)).toBeGreaterThan(390);
  });

  it("pops a blow's number from its victim's plate as it lands, and a status's stamp on the plate", () => {
    const { clock, fx, play } = make();
    play([...act("e1", "hero", { amount: 6 }), { e: "mark", who: "e1", glyph: "mark", n: 2 }, { e: "brace", who: "hero", n: 5 }]);
    clock.advance(100);
    const pop = fx.active().find((it) => it.kind === "pop");
    if (pop?.kind !== "pop") throw new Error("no pop");
    expect(popText(pop)).toBe("-6");
    expect(pop.at).toEqual({ x: 400, y: 610 });
    for (let i = 0; i < 60 && !fx.active().some((it) => it.kind === "stamp"); i++) clock.advance(16);
    expect(fx.active().find((it) => it.kind === "stamp")).toMatchObject({ glyph: "mark", at: PAGE['[data-plate-of="e1"]'] });
    for (let i = 0; i < 60 && !fx.active().some((it) => it.kind === "pop" && it.of === "guard"); i++) clock.advance(16);
    const guard = fx.active().find((it) => it.kind === "pop" && it.of === "guard");
    if (guard?.kind !== "pop") throw new Error("no guard pop");
    expect(popText(guard)).toBe("+5");
  });

  // Regression (last-train, 2026-12-21): a blow Block stopped popped "-0", and one on a figure with no plate said nothing.
  it("says what Block took of a blow it stopped, and a blow on a figure with no plate over its card", () => {
    const { clock, fx, play } = make();
    play(act("e1", "hero", { amount: 6, blocked: true }));
    for (let i = 0; i < 60 && !fx.active().some((it) => it.kind === "pop"); i++) clock.advance(16);
    const pop = fx.active().find((it) => it.kind === "pop");
    expect(pop).toMatchObject({ of: "blocked", n: 6 });
    const bare = make();
    bare.page.delete('[data-plate-of="e1"]');
    bare.page.set('[data-card-zone="e1"]', { x: 100, y: 50, w: 40, h: 30 });
    bare.play(act("hero", "e1", { amount: 4 }));
    for (let i = 0; i < 60 && !bare.fx.active().some((it) => it.kind === "pop"); i++) bare.clock.advance(16);
    expect(bare.fx.active().find((it) => it.kind === "pop")).toMatchObject({ of: "hit", n: 4, at: { x: 120, y: 50 } });
  });

  it("draws nothing at Instant, clears on a skip to the end, and keeps nothing once the replay has ended", () => {
    const instant = make("instant");
    instant.play(act("e1", "hero"));
    expect(instant.fx.active()).toEqual([]);
    const skipped = make();
    skipped.play([...act("e1", "hero", { hits: 3 }), { e: "move", uid: 7, from: "hand", to: "discard" }]);
    skipped.clock.advance(120);
    expect(skipped.fx.active().length).toBeGreaterThan(0);
    skipped.r.skip();
    skipped.r.skip();
    expect(skipped.fx.active()).toEqual([]);
    const ended = make();
    ended.play(act("e1", "hero"));
    for (let i = 0; i < 100 && ended.r.busy(); i++) ended.clock.advance(16);
    expect(ended.fx.active()).toEqual([]);
  });
});
