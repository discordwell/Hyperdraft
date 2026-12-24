// The cards' pictures that have an eye of their own (skin/takes.ts), as they are read: small, and side by side.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { tone } from "../skin.tsx";
import { Scene, seen, type Window } from "../skin/eye.ts";
import { TAKES, framed, type Take } from "../skin/takes.ts";

/** What a picture is about: all that stands in it but the ground. */
class Subject extends Scene {
  override rock(): this { return this; }
  override earth(): this { return this; }
  override ridge(): this { return this; }
}
const EMPTY = "#FF00FF", SKY = new Set([EMPTY, tone(EMPTY, 1)]);
/** A full hand's window at the desk, one of a card two blocks wide, a card's tallest, a phone's block and the narrowest there is. */
const WINDOWS: Readonly<Record<string, Window>> = {
  hand: { w: 154, h: 48, tall: 41, under: 3 },
  wide: { w: 340, h: 80, tall: 73, under: 3 },
  tall: { w: 154, h: 120, tall: 77, under: 17 },
  block: { w: 64, h: 64, tall: 64, under: 0 },
  phone: { w: 64, h: 90, tall: 90, under: 0 },
};

/** The picture in black: which of its cells what it is about takes. */
function black(take: Take, window: Window): readonly boolean[] {
  const { scene, eye } = framed(take, window.w, window.h);
  const s = new Subject();
  scene(s);
  const parts = seen(s, window.w === 64 ? { ...eye, high: eye.high*1.4 } : eye, window, [EMPTY, EMPTY, EMPTY, EMPTY]);
  for (;;) {
    const next = parts.next();
    if (next.done) return next.value.pixels.map((ink) => !SKY.has(ink));
  }
}
const count = (cells: readonly boolean[]) => cells.filter(Boolean).length;
const takes = Object.entries(TAKES);

describe("a card's picture with an eye of its own", () => {
  it("is a card's of the game", () => {
    expect(takes.map(([id]) => id).filter((id) => !(id in game.content.cards))).toEqual([]);
  });

  it("is about something large near its middle, in each window a card has", () => {
    const wrong = takes.flatMap(([id, take]) => Object.entries(WINDOWS).filter(([name]) => name !== "wide" || take.wide !== undefined).flatMap(([name, view]) => {
      const cells = black(take, view), n = count(cells), middle = cells.reduce((sum, on, i) => sum+(on ? i%view.w : 0), 0)/n/view.w;
      return n >= .07*cells.length && middle > 1/6 && middle < 5/6 ? [] : [`${id} ${name}: ${Math.round(100*n/cells.length)}% of it, middle at ${middle.toFixed(2)}`];
    }));
    expect(wrong).toEqual([]);
  });

  // Reported 2026-12-23: laid side by side, 95 of the 120 cards had another that covers three quarters or more of the same shape.
  it("has a shape no other has", () => {
    const shapes = takes.map(([id, take]) => [id, black(take, WINDOWS["hand"]!)] as const);
    const alike = shapes.flatMap(([a, one], i) => shapes.slice(i+1).flatMap(([b, two]) => {
      const share = count(one.map((on, k) => on && two[k]!))/count(one.map((on, k) => on || two[k]!));
      return share < .75 ? [] : [`${a} and ${b}: ${share.toFixed(2)}`];
    }));
    expect(alike).toEqual([]);
  });
});
