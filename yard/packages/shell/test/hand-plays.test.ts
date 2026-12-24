// The one rule for playing a card of the hand (ui/hand/plays.ts), on made-up cards: what a press, a drop and Enter do,
// row by row, and the six kinds of card a game with creatures, sources and costs of any number of cards needs.
// Regression (the owner, 2026-12-22): with one foe standing, an attack let go over open ground sprang back to the hand.

import { describe, expect, it } from "vitest";
import type { ActionKey } from "../src/game.ts";
import { handKey, handNow, takeHandKeys } from "../src/ui/hand/now.ts";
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
    // The place's own word on how far, however large the card is that nearly reaches it.
    expect([284, 283].map((y) => spotUnder(two, HAND, GROUND, 350, y, null, 80))).toEqual(["car", TABLE]);
    // Between a full one and a free one, as near to both.
    const [full, free] = [{ ...two[0]!, does: { t: "shut", word: "FULL" } }, two[1]!] as const;
    for (const order of [[full, free], [free, full]] as const) expect(spotUnder(order, HAND, GROUND, 410, 350)).toBe("next");
  });

  // The owner, 2026-12-24 (brief 5.148): it is its own middle that is over a place, and a place it nearly reaches takes it.
  it("lies on the nearest place that takes it from half a card away, but on the open table where that is a place for it", () => {
    const own = [place("car", 300), place("next", 450)].map((p): Spot => ({ ...p, id: p.name, exact: false, does: p.name === "car" ? { t: "shut", word: "FULL" } : { t: "play", key: key("next") } }) as Spot);
    const over = (spots: readonly Spot[], x: number, y: number, low: number | null = null, reach = 60) => spotUnder(spots, HAND, GROUND, x, y, low, reach);
    const [car, next] = own.map((s) => s.rect) as [Spot["rect"], Spot["rect"]];
    expect(over(own, next.x + next.w + 59, next.y + 5)).toBe("next");
    expect(over(own, next.x + next.w + 61, next.y + 5)).toBe(TABLE);
    expect(over(own, car.x - 30, car.y + 5), "a full one only from its own ground").toBe(TABLE);
    expect(over([...own, { ...own[1]!, id: TABLE, name: TABLE, rect: GROUND }], next.x + next.w + 30, next.y + 5)).toBe(TABLE);
    // In the hand it is in the hand, however near a place is.
    expect(over([{ ...own[1]!, rect: { x: 0, y: HAND.y - 40, w: 1000, h: 30 } }], 300, HAND.y + 5)).toBeNull();
  });

  // Regression (Last Train, 602 of 2026-12-24): gripped off its middle, a card let go with the mouse on a lit carriage hung with
  // its middle over the ground, and was played on the ground.
  it("is over the place that takes it under the pointer where its middle is on none, and on the open ground only where neither is", () => {
    const both = card([["ground", TABLE], ["lay", "source1"], ["hit", "e1"]]);
    const over = (mid: readonly [number, number], pointer: readonly [number, number], c = both) => spotUnder(spots(c), HAND, GROUND, ...mid, null, 60, { x: pointer[0], y: pointer[1] });
    const [ground, car, foe, hero] = [[500, 200], [500, 350], [650, 350], [150, 350]] as const;
    const at = (name: string) => spots(both).find((s) => s.name === name)!.id;
    expect([over(ground, car), over(ground, foe), over(ground, ground)]).toEqual([at("source1"), at("e1"), TABLE]);
    expect(over(foe, car), "between two places its own middle").toBe(at("e1"));
    expect(over(ground, hero), "no place of this card's").toBe(TABLE);
    expect(over([500, 700], car), "its middle still in the hand").toBeNull();
    // With the pointer on one that is full it is not spent on the ground beside that: it goes home, and that one says why.
    const full = spotsOf(card([["ground", TABLE], ["hit", "e1"]]), PLACES.map((p) => (p.name === "source1" ? { ...p, shut: "FULL" } : p)));
    expect(spotUnder(full, HAND, GROUND, ...ground, null, 60, { x: car[0], y: car[1] })).toBe("source1");
    expect(spotUnder(full, HAND, GROUND, ...car, null, 60, { x: car[0], y: car[1] })).toBe("source1");
  });

  it("is over what the finger under it is over, where its own middle is over none", () => {
    const low = [{ ...place("car", 300), rect: { x: 300, y: 400, w: 100, h: 60 } }].map((p): Spot => ({ ...p, id: p.name, exact: true, does: { t: "play", key: key("car") } }) as Spot);
    expect(spotUnder(low, HAND, GROUND, 350, 330, 430)).toBe("car");
    expect(spotUnder(low, HAND, GROUND, 350, 330)).toBe(TABLE);
    const both = [...low, { ...low[0]!, id: "foe", name: "foe", rect: { x: 300, y: 250, w: 100, h: 120 } }];
    expect(spotUnder(both, HAND, GROUND, 350, 330, 430), "its own middle first").toBe("foe");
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
