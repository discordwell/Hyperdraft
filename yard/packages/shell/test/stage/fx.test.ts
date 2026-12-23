// The effects over the page, from beats on a real replayer: a card flies from where it is drawn to the zone it goes to,
// and a card drawn from a pile flies from the pile to its place once its place is drawn; a blow's number pops from its
// victim's plate, a status's stamp lands on the plate; all of it on the replay's clock, so nothing is drawn at Instant,
// a skip to the end clears it, and nothing stays once the replay has ended. At motion off nothing flies and a number is
// a mark that stands still.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Log, MotionLevel, Rect } from "../../src/game.ts";
import { ManualClock } from "../../src/stage/clock.ts";
import type { Locate } from "../../src/stage/fx/fx.ts";
import { Effects, poseAt } from "../../src/stage/fx/fx.ts";
import { FxLayer, popText } from "../../src/stage/fx/FxLayer.tsx";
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

function make(speed: "normal" | "instant" = "normal", level: MotionLevel = "light", letGo?: (uid: number) => Rect | null) {
  const clock = new ManualClock();
  const r = createReplayer<FxShape>({ clock, engine: fixtureEngine, cues: fixtureCues, obs: () => V, motion: () => (level === "off" ? "reduced" : "full"), strict: true });
  r.reset(V);
  r.setSpeed(speed);
  // The page as it stands now: a test draws a card's place after its cue, as the page draws it after the fold.
  const page = new Map(Object.entries(PAGE));
  const locate: Locate = (s) => page.get(s) ?? null;
  const fx = new Effects(r, clock, { locate, capture: (s) => (page.has(s) ? ({ copyOf: s } as unknown as Element) : null), level: () => level, ...(letGo === undefined ? {} : { letGo }) });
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
