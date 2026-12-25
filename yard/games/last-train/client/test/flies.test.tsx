// What comes at a foe when a card strikes him (flung.ts, rail/flies.ts): every card that strikes throws what it shows, on
// him as the blow lands and gone soon after, and only what her deck can throw is asked for. What it looks like is looked
// at on film, not tested here.

import type { ImageSource } from "pixi.js";
import { Rectangle, Texture } from "pixi.js";
import { describe, expect, it } from "vitest";
import { KINDS } from "../../mechanics/train/cards.ts";
import { flatActs } from "../../mechanics/types.ts";
import { flyUrl } from "../art.tsx";
import { SHOT_MS, shotOf } from "../blow.ts";
import { FLUNG, flungOf, partsOf, thrownBy } from "../flung.ts";
import { strikesWith } from "../heard.ts";
import { FLY_CUTS } from "../rail/fly-cuts.ts";
import type { Broken } from "../rail/broken.ts";
import { Flies, largeOn } from "../rail/flies.ts";
import { Marks } from "../rail/marks.ts";
import { FIG } from "../shape.tsx";

type Kind = keyof typeof KINDS;
const kinds = Object.keys(KINDS) as readonly Kind[];
const strikes = (kind: Kind, how: "played" | "coupled"): boolean => flatActs(KINDS[kind][how][0]).some((a) => a.do === "hit");
/** What each card throws, from her hand and from the train, blow after blow. */
const all = Object.keys(FLUNG).flatMap((kind) => [true, false].flatMap((played) => [0, 1].map((nth) => ({ kind, played, nth, flung: flungOf(kind, played, nth)! }))));

const [FROM, TO] = [{ x: 900, y: 560 }, { x: 420, y: 480 }];
const [STARTS, LANDS] = [1000, 1000 + SHOT_MS];
/** A carriage to throw, two pieces of load on it. */
const LOAD = { texture: Texture.WHITE, x: 60, y: 40, w: 100, h: 60 };
const CARRIAGE = { texture: new Texture({ source: Texture.WHITE.source, frame: new Rectangle(0, 0, 1, 1) }), breaks: { k: 1, wreck: { ...LOAD, x: 150, y: 50, w: 300, h: 100 }, pieces: [LOAD, { ...LOAD, x: 200 }] } satisfies Broken, long: 180 };
/** What is drawn by hand, with no picture. */
const drawn = (way: string): boolean => way === "loops" || way === "pours" || way === "showers";
/** What stands on the stage of one throw, `t` ms along: how many pictures, and the nearest and the furthest of them from him. */
function thrown(kind: string, o: { readonly played?: boolean; readonly ms?: number; readonly nth?: number } = {}) {
  const flies = new Flies(new Marks());
  for (const [name, row] of Object.entries(FLY_CUTS)) flies.has(name, row, Texture.WHITE.source as unknown as ImageSource);
  const flung = flungOf(kind, o.played ?? true, o.nth)!;
  const lands = STARTS + (o.ms ?? SHOT_MS);
  const throwIt = (starts: number, end: number): boolean => flies.throws({ flung, size: 1, by: FIG.hero, who: FIG.foe(1), from: () => FROM, to: () => TO, starts, lands: end, k: 1, ...(flung.way === "hurls" ? { carriage: CARRIAGE } : {}) });
  expect(throwIt(STARTS, lands)).toBe(true);
  const seen = (t: number): readonly { readonly x: number; readonly y: number; readonly turn: number; readonly far: number }[] => {
    flies.draw(t, true);
    return flies.root.children.slice(2).filter((c) => c.visible).map((c) => ({ x: c.x, y: c.y, turn: c.rotation, far: Math.hypot(c.x - TO.x, c.y - TO.y) }));
  };
  /** Whether what is drawn, a rope, a gush or sparks, is on him. */
  const roped = (t: number): boolean => {
    flies.draw(t, true);
    const b = flies.root.children[flung.way === "showers" ? 0 : 1]!.getLocalBounds();
    return b.width > 0 && b.x < TO.x && b.x + b.width > TO.x && b.y < TO.y && b.y + b.height > TO.y;
  };
  return { flies, seen, roped, throwIt, lands };
}

describe("what comes at a foe", () => {
  it("is what the card shows, for every card that strikes; and steam, embers and shot for those that throw them", () => {
    const iron = kinds.flatMap((kind) => (["played", "coupled"] as const).filter((how) => strikes(kind, how) && flungOf(kind, how === "played") === null && shotOf(kind) === "iron").map((how) => `${kind} ${how}`));
    expect(iron).toEqual([]);
  });

  it("is drawn at the size of the page it is on, and no smaller than four fifths of that before a long train", () => {
    const desk = { wide: 1728, high: 934 }, phone = { wide: 844, high: 390 };
    expect(largeOn(desk, 1)).toBe(1);
    expect(largeOn(desk, 0.5)).toBeCloseTo(0.8);
    expect(largeOn(phone, 1)).toBeLessThan(0.55);
    expect(largeOn(phone, 0.3)).toBeCloseTo(0.8 * largeOn(phone, 1));
  });

  it("is a picture there is, and none is cut that nothing throws", () => {
    const names = new Set(Object.keys(FLUNG).flatMap(thrownBy));
    expect([...names].sort()).toEqual(Object.keys(FLY_CUTS).sort());
    for (const name of names) expect(flyUrl(name), name).not.toBeNull();
    for (const kind of Object.keys(FLUNG)) expect(kinds, kind).toContain(kind);
  });

  it("is on him as the blow lands, whichever way it comes, and has left him before the next act", () => {
    for (const { kind, played, nth, flung } of all) {
      const { seen, roped, lands } = thrown(kind, { played, nth });
      if (drawn(flung.way)) {
        expect([roped(STARTS), roped(lands), roped(lands + 640)], kind).toEqual([false, true, false]);
        continue;
      }
      expect(seen(STARTS).every((p) => p.far > 200), `${kind} sets out`).toBe(true);
      if (flung.way !== "swings" && flung.way !== "slams" && flung.way !== "bites" && flung.way !== "roars") expect(Math.min(...seen(lands).map((p) => p.far)), `${kind} lands`).toBeLessThan(60);
      expect(seen(lands).length, kind).toBeGreaterThan(0);
      expect(seen(lands + 640), `${kind} is gone`).toEqual([]);
    }
  });

  it("keeps the time the blow has, at Fast as at Normal", () => {
    for (const { kind, played, nth, flung } of all) {
      const { seen, roped, lands } = thrown(kind, { played, nth, ms: SHOT_MS / 2 });
      expect(drawn(flung.way) ? roped(lands) : seen(lands).length > 0, kind).toBe(true);
      expect(seen(lands + 400), kind).toEqual([]);
    }
  });

  it("is never the same twice, one blow after another", () => {
    for (const kind of ["headbutt", "steam_hammer", "chuck_wagon"]) {
      const { seen, throwIt, lands } = thrown(kind);
      const one = seen(lands)[0]!;
      throwIt(STARTS + 2000, LANDS + 2000);
      const two = seen(LANDS + 2000)[0]!;
      expect(Math.abs(two.turn - one.turn), kind).toBeGreaterThan(0.04);
    }
  });

  it("is the old shot until its picture has come", () => {
    const flies = new Flies(new Marks());
    expect(flies.throws({ flung: flungOf("headbutt", true)!, size: 1, by: FIG.hero, who: FIG.foe(1), from: () => FROM, to: () => TO, starts: STARTS, lands: LANDS, k: 1 })).toBe(false);
    expect(flies.root.children.filter((c) => c.visible && c.label === "Sprite")).toEqual([]);
  });

  it("is off the page at once where the page keeps still", () => {
    const { flies, seen } = thrown("full_freight");
    expect(seen(STARTS + 60).length).toBeGreaterThan(0);
    flies.draw(STARTS + 70, false);
    expect(flies.root.children.length).toBe(2);
  });

  it("is a rope with nothing to fetch, and all of a safe with what is in it", () => {
    expect(thrownBy("cowhand")).toEqual([]);
    expect(partsOf("safe").length).toBeGreaterThan(1);
  });

  it("is heard as what it is: a head is bone, a crate is wood, a rope cracks", () => {
    expect(["headbutt", "full_freight", "cowhand", "steam_hammer"].map((k) => strikesWith(k, true))).toEqual(["by.brow", "by.crate", "by.whip", "by.hammer"]);
  });
});
