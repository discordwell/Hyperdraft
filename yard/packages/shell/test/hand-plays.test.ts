// The one rule for playing a card of the hand (ui/hand/plays.ts), on made-up cards: what a press, a drop and Enter do,
// row by row, and the six kinds of card a game with creatures, sources and costs of any number of cards needs.
// Regression (the owner, 2026-12-22): with one foe standing, an attack let go over open ground sprang back to the hand.

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../src/game.ts";
import { handKey, handNow, takeHandKeys } from "../src/ui/hand/now.ts";
import { NARROW_LEAST, layHand } from "../src/ui/hand/lay.ts";
import type { HandCard, Marks, Place, Spot, Then } from "../src/ui/hand/plays.ts";
import { ARROWS, NO_MARKS, TABLE, asksWhich, cardPlace, dropCard, enterCard, lifts, oneKey, onlySaid, outcome, placeThatWay, plays, pressCard, pressSpot, spotUnder, spotsOf, standing } from "../src/ui/hand/plays.ts";

const key = (s: string) => s as ActionKey;
const HAND = { x: 100, y: 600, w: 800, h: 180 };
const GROUND = { x: 0, y: 40, w: 1000, h: 550 };
const place = (name: string, x: number, exact = false): Place => ({ name, rect: { x, y: 300, w: 100, h: 100 }, says: name, exact });
/** The table: two foes, a creature of hers, a laid source, the hero, the spent pile beside the hand, and a card in it. */
const PLACES: readonly Place[] = [
  { name: TABLE, rect: GROUND, says: "the table" },
  place("e1", 600),
  place("e2", 750),
  place("ally1", 300),
  place("source1", 450, true),
  place("hero", 100),
  { name: "spent", rect: { x: 920, y: 620, w: 60, h: 90 }, says: "the spent pile" },
  { name: cardPlace(7), rect: { x: 300, y: 600, w: 90, h: 180 }, says: "another card" },
];
const card = (ways: readonly (readonly [string, string])[], any?: HandCard["any"]): Pick<HandCard, "ways" | "any"> => ({ ways: ways.map(([k, at]) => ({ key: key(k), at })), ...(any === undefined ? {} : { any }) });
const REST = { up: false, marked: [] as readonly string[] };
type Playable = Pick<HandCard, "ways" | "any" | "gives" | "why" | "answer">;
const spots = (c: Playable, marked: readonly string[] = []): readonly Spot[] => spotsOf(c, PLACES, marked);
/** Lets a card go at a point of the page. */
const letGo = (c: Playable, x: number, y: number, held = REST): Then => dropCard(c, spots(c, held.marked), spotUnder(spots(c, held.marked), HAND, GROUND, x, y), held);
const press = (c: Playable, name: string, marked: readonly string[] = []): Then => pressSpot(c, spots(c, marked).find((s) => s.id === name)!, marked);
const play = (k: string): Then => ({ t: "play", key: key(k) });
const BACK: Then = { t: "back" };
const OPEN = [520, 100] as const;
const ON_E2 = [800, 350] as const;
const IN_HAND = [500, 700] as const;
const NOWHERE = [500, 10] as const;

// A stranger let go of a card beside a foe, one of two: it went back up, and nothing said why (2026-12-23).
describe("a card let go beside the places it can go to", () => {
  const asks = (c: Playable, [x, y]: readonly [number, number]) => { const over = spotUnder(spots(c), HAND, GROUND, x, y); return asksWhich(spots(c), over, dropCard(c, spots(c), over, REST)); };

  it("is asked which it is meant for where there are several, and nowhere else", () => {
    const either = card([["k1", "e1"], ["k2", "e2"]]);
    expect(letGo(either, ...OPEN)).toMatchObject({ t: "up" });
    expect(asks(either, OPEN)).toBe(true);
    expect(asks(either, ON_E2)).toBe(false);
    expect(asks(either, IN_HAND)).toBe(false);
    expect(asks(card([["k1", "e1"]]), OPEN)).toBe(false);
    expect(asks(card([["k1", TABLE]]), OPEN)).toBe(false);
  });
});

// The rule a game with a second use for its cards needs (ask pelagic2, 2026-12-22): a card too dear to play is still ink.
describe("a card that can't be played and has somewhere to go", () => {
  const dear = { ...card([["ink", "ally1"]]), why: "It costs 3, and you have 1." };

  it("lifts, goes to its place alone, and says why where it is let go on the open table", () => {
    expect([lifts(dear), plays(dear)]).toEqual([true, false]);
    expect(pressCard(dear, false)).toEqual({ t: "up", marked: [] });
    expect(letGo(dear, 350, 350)).toEqual(play("ink"));
    expect(letGo(dear, ...OPEN)).toEqual({ t: "back", why: dear.why });
    expect(letGo(dear, ...ON_E2)).toEqual({ t: "back", why: dear.why });
    for (const [x, y] of [IN_HAND, NOWHERE]) expect(letGo(dear, x, y)).toEqual(BACK);
    // Nothing is said to come of it over the open table, where a playable card with one place would go to it.
    expect(outcome(dear, spots(dear), TABLE, REST, true)).toEqual({ over: null, key: null });
  });

  it("is picked up by a first Enter, never spent by it", () => {
    expect(oneKey(dear)).toBeNull();
    expect(enterCard(dear, spots(dear), [])).toEqual(play("ink"));
  });

  it("is held by the game at a place that sends no action yet", () => {
    const first = { ways: [], gives: ["ally1"], why: "It costs 3, and you have 1." };
    expect(lifts(first)).toBe(true);
    expect(letGo(first, 350, 350)).toEqual({ t: "give", at: "ally1" });
    expect(press(first, "ally1")).toEqual({ t: "give", at: "ally1" });
    expect(lifts({ ways: [], why: "It costs 3, and you have 1." })).toBe(false);
  });

  it("is played on the table or given at its place, by where it is let go", () => {
    const both = { ...card([["free", TABLE]]), gives: ["ally1"] };
    expect(letGo(both, ...OPEN)).toEqual(play("free"));
    expect(letGo(both, 350, 350)).toEqual({ t: "give", at: "ally1" });
    expect(oneKey(both)).toBeNull();
  });
});

describe("a card of the hand", () => {
  const free = card([["free", TABLE]]);
  const sole = card([["one", "e1"]]);
  const several = card([["one", "e1"], ["two", "e2"]]);

  it("is picked up by a press, never played, and put back by a second", () => {
    for (const c of [free, sole, several]) {
      expect(pressCard(c, false)).toEqual({ t: "up", marked: [] });
      expect(pressCard(c, true)).toEqual(BACK);
    }
    expect(pressCard(card([]), false)).toBeNull();
  });

  it("is played by a press on one of its places", () => {
    expect(press(free, TABLE)).toEqual(play("free"));
    expect(press(several, "e2")).toEqual(play("two"));
  });

  it("with one foe standing is played at it wherever over the table it is let go", () => {
    for (const [x, y] of [OPEN, ON_E2, [650, 350]] as const) expect(letGo(sole, x, y)).toEqual(play("one"));
  });

  it("with several foes is played at the one it is let go over, and stays up over open ground", () => {
    expect(letGo(several, ...ON_E2)).toEqual(play("two"));
    expect(letGo(several, ...OPEN)).toEqual({ t: "up", marked: [] });
  });

  it("goes back when it is let go over the hand or over nothing", () => {
    for (const c of [free, sole, several]) for (const [x, y] of [IN_HAND, NOWHERE]) expect(letGo(c, x, y)).toEqual(BACK);
  });

  it("goes back from a place that is full and says so, which is known while the card is over it", () => {
    const full = [...PLACES, { ...place("car", 450), shut: "FULL" }];
    const at = spotsOf(sole, full);
    const over = spotUnder(at, HAND, GROUND, 500, 350);
    expect(over).toBe("car");
    expect(dropCard(sole, at, over, REST)).toEqual({ t: "back", why: "FULL" });
    expect(outcome(sole, at, over, REST, true)).toEqual({ over: "car", key: null });
    // It is no place to go by the keys.
    expect(enterCard(sole, at, [])).toEqual(play("one"));
  });

  // Regression (Last Train by finger, 2026-12-23): a card let go 8 px beside the carriage it was meant for was spent on the one foe.
  it("still lies on a place that takes a slip when let go a little past it, and on the nearer of two; further off it is on the open table", () => {
    const two = (["car", "next"] as const).map((name, i): Spot => ({ ...place(name, 300 + 120 * i, true), id: name, exact: true, near: 16, does: { t: "play", key: key(name) } }));
    const over = (x: number, y: number) => spotUnder(two, HAND, GROUND, x, y);
    expect([over(350, 292), over(350, 284), over(350, 283)]).toEqual(["car", "car", TABLE]);
    expect([over(408, 350), over(413, 350)]).toEqual(["car", "next"]);
    expect(spotUnder(two.map((s) => ({ ...s, near: 0 })), HAND, GROUND, 350, 292)).toBe(TABLE);
  });

  it("is played by Enter where it has one place, and shows its places where it has several", () => {
    expect(oneKey(sole)).toBe("one");
    expect(enterCard(free, spots(free), [])).toEqual(play("free"));
    expect(oneKey(several)).toBeNull();
    expect(enterCard(several, spots(several), [])).toBeNull();
  });
});

describe("the six kinds of card of a game with more on its table", () => {
  it("is let go on a creature, a laid source, a card of the hand, the spent pile or the hero", () => {
    const c = card([["ally", "ally1"], ["source", "source1"], ["card", cardPlace(7)], ["spent", "spent"], ["hero", "hero"]]);
    expect(letGo(c, 350, 350)).toEqual(play("ally"));
    expect(letGo(c, 500, 350)).toEqual(play("source"));
    expect(letGo(c, 340, 700)).toEqual(play("card"));
    expect(letGo(c, 950, 660)).toEqual(play("spent"));
    expect(letGo(c, 150, 350)).toEqual(play("hero"));
    expect(letGo(c, 600, 700)).toEqual(BACK);
  });

  it("lifts with no plain play while it can go anywhere at all, and is not spent on open ground", () => {
    const c = card([["lay", "source1"]]);
    expect(lifts(c)).toBe(true);
    expect(letGo(c, ...OPEN)).toEqual({ t: "up", marked: [] });
    expect(lifts(card([]))).toBe(false);
    // One foe and a source it could be laid on: open ground is the foe.
    expect(letGo(card([["one", "e1"], ["lay", "source1"]]), ...OPEN)).toEqual(play("one"));
  });

  const any = card([], { of: ["e1", "e2", "ally1"], most: 2, go: (m) => key(`go:${[...m].sort().join("+")}`) });

  it("of any number marks what it is pressed onto or let go over, and stays up", () => {
    expect(letGo(any, ...ON_E2)).toEqual({ t: "up", marked: ["e2"] });
    expect(press(any, "e1", ["e2"])).toEqual({ t: "up", marked: ["e2", "e1"] });
    expect(press(any, "e2", ["e2", "e1"])).toEqual({ t: "up", marked: ["e1"] });
    expect(press(any, "ally1", ["e2", "e1"])).toEqual({ t: "up", marked: ["e1", "ally1"] });
    expect(letGo(any, ...OPEN, { up: true, marked: ["e1", "e2"] })).toEqual(play("go:e1+e2"));
    expect(enterCard(any, spots(any, ["e1"]), ["e1"])).toEqual(play("go:e1"));
  });

  it("with nothing marked stays up on its first drop on open ground, and a press there lets it go as it stands", () => {
    expect(letGo(any, ...OPEN)).toEqual({ t: "up", marked: [] });
    expect(press(any, TABLE)).toEqual(play("go:"));
    expect(enterCard(any, spots(any), [])).toBeNull();
    const must = card([], { of: ["e1"], go: (m) => (m.length === 0 ? null : key("go")) });
    expect(press(must, TABLE)).toEqual({ t: "up", marked: [] });
  });

  it("is said to go to its one plain place, whatever else may take it", () => {
    const said = (c: Playable) => onlySaid(spots(c));
    expect(said(card([["one", "e1"]]))).toBe("e1");
    expect(said(card([["one", "e1"], ["lay", "source1"]]))).toBe("e1");
    expect(said(card([["lay", "source1"]]))).toBe("source1");
    expect(said(card([["one", "e1"], ["two", "e2"]]))).toBeNull();
    expect(said(any)).toBeNull();
  });

  // Regression (ask pelagic2, 2026-12-22): played, undone and dragged out once more, it went at once with its old marks.
  it("of any number has its marks until it is put down or leaves the hand", () => {
    const marks: Marks = { uid: 3, marked: ["e1"] };
    expect(standing(marks, 3, 3, true)).toBe(marks);
    // Marked by its first drop, before the page has it up.
    expect(standing(marks, null, null, true)).toBe(marks);
    expect(standing(marks, 3, null, true)).toEqual(NO_MARKS);
    expect(standing(marks, 3, 4, true)).toEqual(NO_MARKS);
    expect(standing(marks, 3, 3, false)).toEqual(NO_MARKS);
    expect(standing(NO_MARKS, 3, null, false)).toBe(NO_MARKS);
  });

  it("with two ways to be played on open ground shows two places, and each is its own way", () => {
    const c = card([["plain", TABLE], ["dear", TABLE]]);
    const two = spots(c);
    expect(two.map((s) => s.id)).toEqual(["stage#0", "stage#1"]);
    expect(two[0]!.rect.x + two[0]!.rect.w).toBeLessThan(two[1]!.rect.x);
    expect(letGo(c, 200, 100)).toEqual(play("plain"));
    expect(letGo(c, 800, 100)).toEqual(play("dear"));
    expect(enterCard(c, two, [])).toBeNull();
  });

  it("tells what it will do by what is under the pointer, all the time it is held", () => {
    const sole = card([["one", "e1"]]);
    const at = (c: ReturnType<typeof card>, x: number, y: number, held = REST) => outcome(c, spots(c, held.marked), spotUnder(spots(c, held.marked), HAND, GROUND, x, y), held, true);
    expect(at(sole, ...OPEN)).toEqual({ over: "e1", key: "one" });
    expect(at(sole, ...IN_HAND)).toEqual({ over: null, key: null });
    expect(at(any, ...ON_E2)).toEqual({ over: "e2", key: null });
    expect(at(any, ...OPEN, { up: true, marked: ["e2"] })).toEqual({ over: TABLE, key: "go:e2" });
    // Up and pointed at a place, not dragged: the open table is not that foe.
    expect(outcome(sole, spots(sole), TABLE, { up: true, marked: [] }, false)).toEqual({ over: null, key: null });
  });
});

describe("a card while a question is asked of the hand", () => {
  // Such a card did nothing when it was dragged, and said nothing (the hand's first check, 2026-12-22).
  const asked = { ways: [{ key: key("play"), at: "e1" }], why: "It costs 1 energy.", answer: key("discard") };
  it("answers it let go anywhere over the table, over a foe too, and goes back over the hand", () => {
    expect(spots(asked).map((s) => s.name)).toEqual([TABLE]);
    expect(letGo(asked, ...OPEN)).toEqual(play("discard"));
    expect(letGo(asked, ...ON_E2)).toEqual(play("discard"));
    expect(letGo(asked, ...IN_HAND)).toEqual(BACK);
  });
  it("does not lift where it can't be the answer", () => {
    expect(lifts({ ...asked, answer: null })).toBe(false);
    expect(spots({ ...asked, answer: null })).toEqual([]);
  });
});

describe("the hand's row", () => {
  const LAY = { h: 186, w: 150, whole: 140 };
  it("draws cards whole while they read, then narrow side by side, then in a fan, always inside the row", () => {
    for (let n = 1; n <= 24; n++) {
      const row = layHand(n, 1089, LAY);
      expect(row).toHaveLength(n);
      for (const s of row) expect(s.narrow ? s.w >= NARROW_LEAST : s.w >= LAY.whole, `${n} cards`).toBe(true);
      expect(row[0]!.x).toBeGreaterThanOrEqual(0);
      expect(row.at(-1)!.x + row.at(-1)!.w).toBeLessThanOrEqual(1090);
      if (n <= 14) for (const s of row) expect(s.inSight, `${n} cards`).toBe(s.w);
    }
    expect(layHand(5, 1089, LAY)[0]!.narrow).toBe(false);
    expect(layHand(10, 1089, LAY)[0]!.narrow).toBe(true);
  });
});

describe("the hand on the page", () => {
  it("takes the page's keys while it is drawn, and tells what it holds only when that changes", () => {
    expect(handKey({ key: "1", target: null })).toBe(false);
    const off = takeHandKeys((e) => e.key === "1");
    expect(handKey({ key: "1", target: null })).toBe(true);
    expect(handKey({ key: "x", target: null })).toBe(false);
    off();
    expect(handKey({ key: "1", target: null })).toBe(false);
    let told = 0;
    const stop = handNow.subscribe(() => told++);
    const now = { uid: 1, by: "drag", over: "e1", key: key("one"), marked: [] } as const;
    handNow.set(now);
    handNow.set({ ...now, marked: [] });
    handNow.set({ ...now, over: null, key: null });
    handNow.set(null);
    stop();
    expect(told).toBe(3);
  });
});

// Regression (a player's look, 2026-12-22): Down from the last foe went up to the first carriage, and Up from the last
// carriage to the one before it.
describe("an arrow among the places of the card that is up", () => {
  /** Three carriages in a row, and two foes under the second and the third. */
  const rects = [...[100, 220, 340].map((x) => ({ x, y: 80, w: 110, h: 90 })), ...[200, 360].map((x) => ({ x, y: 260, w: 140, h: 180 }))];
  const goes = (from: number, k: string) => placeThatWay(rects, from, ARROWS[k]!);

  it("goes to the nearest place that way, keeps to the row along it and round its ends, and stops at the top and the foot", () => {
    expect([goes(0, "ArrowRight"), goes(1, "ArrowRight"), goes(2, "ArrowRight")]).toEqual([1, 2, 0]);
    expect([goes(0, "ArrowLeft"), goes(4, "ArrowLeft"), goes(3, "ArrowLeft")]).toEqual([2, 3, 4]);
    expect([goes(1, "ArrowDown"), goes(2, "ArrowDown"), goes(3, "ArrowDown"), goes(4, "ArrowDown")]).toEqual([3, 4, null, null]);
    expect([goes(3, "ArrowUp"), goes(4, "ArrowUp"), goes(0, "ArrowUp")]).toEqual([1, 2, null]);
  });
});
