// The numbers of the Yard and the crying pig of the first cells (2026-12-24; mechanics/cage/foes, a file each). What is shown before a
// turn's end is what happens (`asShown`), what a card held on a thing shows is what it does, and a rule does what its sentence
// says and no more.

import { describe, expect, it } from "vitest";
import { HARD_PUSH } from "../../content/hard.ts";
import { FETCH } from "../../mechanics/cage/foes/corgi.ts";
import { BUTT } from "../../mechanics/cage/foes/goat.ts";
import { SPARE } from "../../mechanics/cage/foes/squid.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, edit, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const cage = (f: FoeFight) => cageIn(f.s, f.game);
const inside = (f: FoeFight): readonly number[] => cage(f).inCage.map((uid) => f.things.indexOf(uid));
const bars = (f: FoeFight): number => viewOf(f).bars;
const frights = (f: FoeFight): readonly number[] => f.things.map((_, i) => lineOf(f, i).fright);
const pushes = (f: FoeFight): readonly number[] => f.things.map((_, i) => lineOf(f, i).push);
const kinds = (x: { readonly signs: readonly { readonly kind: string }[] }): readonly string[] => x.signs.map((s) => s.kind);
/** The fight on his next turn, with the hand he was dealt. */
const next = (f: FoeFight): FoeFight => ({ ...f, hand: read(f.s, f.game).enc.piles.hand.map((c) => c.uid) });
const caged = (key: string, panic?: number): ThingPut => ({ key, in: true, ...(panic === undefined ? {} : { panic }) });
/** What Surprise! gives the one it is aimed at, its noise with it, and what its noise gives each other. */
const [AIMED, HEARD] = [6, 1];

describe("SCP-7566, the Knocking Squid", () => {
  // It pushes 4, and on Hard what Hard adds more.
  it.each([
    [false, 4 + SPARE.regular, true], [false, 5 + SPARE.regular, false],
    [true, 4 + HARD_PUSH[2] + SPARE.hard, true], [true, 5 + HARD_PUSH[2] + SPARE.hard, false],
  ] as const)("walks out in the door past 4 bars to spare, 1 on Hard (hard %s, %i bars: held %s)", (hard, up, held) => {
    const f = foeFight([caged("squid"), "eyes"], [], { hard, bars: up });
    const turn = asShown(f);
    expect([turn.heads, kinds(turn)]).toEqual(held ? [1, []] : [0, ["wearsDoor"]]);
    expect(cage(turn.after).bars).toBe(0);
  });

  it("says what it does, is loose at half its nerve, and the door shuts on whoever is left", () => {
    const turn = asShown(foeFight([caged("squid", 3), caged("monitor")], [], { bars: 40 }));
    expect(turn.said).toEqual(["SCP-7566 puts the door on and walks out in it."]);
    expect(lineOf(turn.after, 0)).toMatchObject({ fright: 8, panic: 0, inCage: false });
    expect(cage(turn.after).cells.map((c) => c.heads)).toEqual([1]);
  });

  it("two of them go by the same bars: both out, or both in", () => {
    expect(asShown(foeFight([caged("squid"), caged("squid")], [], { bars: 13 })).heads).toBe(0);
    expect(asShown(foeFight([caged("squid"), caged("squid"), "eyes"], [], { bars: 12 })).heads).toBe(2);
  });

  it("a door he holds and A Hundred Days keep it", () => {
    expect(asShown(foeFight([caged("squid"), "eyes"], [], { bars: 2 }), "hold").heads).toBe(1);
    expect(cage(playIn(foeFight([caged("squid"), "eyes"], ["hundred_days"], { bars: 40 }), 0)).cells).toHaveLength(1);
  });
});

describe("SCP-3097, Enormous Corgis", () => {
  it("each loose one but the one he aims at fetches: 3 more Fright there, and it pushes 1 harder", () => {
    const f = foeFight(["corgi", "corgi", "corgi"], ["surprise"]);
    const g = playIn(f, 0, 0);
    expect(frights(g)).toEqual([AIMED + 2 * FETCH.fright, HEARD, HEARD]);
    expect(pushes(g)).toEqual([3, 4, 4]);
    expect(g.signs).toEqual([1, 2].map((i) => ({ foe: f.things[i], kind: "fetches", on: { thing: f.things[0] }, n: 3 })));
    expect(g.said[0]).toBe("SCP-3097 2 fetches: 3 more Fright on SCP-3097 1, and it pushes 1 harder.");
  });

  it("fetches once a card however often the card hits, and lets a card aimed at nobody go by", () => {
    const twice = playIn(foeFight(["eyes", "corgi"], ["double_take"]), 0, 0);
    expect([kinds(twice), pushes(twice)[1]]).toEqual([["fetches"], 4]);
    const loud = playIn(foeFight(["eyes", "corgi"], ["hello"]), 0);
    expect([kinds(loud), pushes(loud)[1]]).toEqual([[], 3]);
  });

  it("its 3 can be what breaks the one he aimed at, and on one the card has run in it is extra push", () => {
    const near = playIn(foeFight([{ key: "eyes", fright: 29 - AIMED - 2 }, "corgi"], ["surprise"]), 0, 0);
    expect([inside(near), lineOf(near, 0).panic]).toEqual([[0], 1]);
    const ran = playIn(foeFight([{ key: "eyes", fright: 29 - AIMED }, "corgi"], ["surprise"]), 0, 0);
    expect([inside(ran), lineOf(ran, 0).panic]).toEqual([[0], 3]);
  });

  it("in the cage it fetches nothing, keeps its size there, and is its own size again once it is out", () => {
    const f = foeFight(["eyes", { key: "corgi", fright: 19 }], ["surprise", "surprise"]);
    // The card's own noise breaks it, so it is in the cage as the card is done.
    const g = playIn(f, 0, 0);
    expect([inside(g), kinds(g), pushes(g)[1]]).toEqual([[1], [], 3]);
    const big = playIn(foeFight(["eyes", { key: "corgi", fright: 18 }], ["surprise", "surprise"]), 0, 0);
    expect(pushes(big)[1]).toBe(4);
    const in_ = playIn(big, 1, 0);
    expect([inside(in_), lineOf(in_, 1).push]).toEqual([[1], 4]);
    const out = asShown(in_);
    expect([out.does, lineOf(out.after, 1).push]).toEqual(["burst", 3]);
  });

  // A Hundred Days takes nobody he aims at, so no card of the pool shuts a door on its own target yet: the state is set by hand.
  it("runs after nothing where the one he aimed at is gone by then, and grows no bigger", () => {
    const f = foeFight(["eyes", "corgi"], ["duck"]);
    const gone = { ...f, s: edit(f.s, (_es, c) => void (c.foes![f.things[1]!]!.own = { after: 999 }), f.game) };
    const g = playIn(gone, 0);
    expect([kinds(g), pushes(g)[1]]).toEqual([[], 3]);
  });
});

describe("SCP-1175, Goat Skulls", () => {
  // One that runs in on just the card's own Fright, so what it pushes with past its nerve is all the statue's.
  const nerve = (key: string, hard = false): number => lineOf(foeFight([key], [], { hard }), 0).nerve;
  const near = (hard = false): ThingPut => ({ key: "eyes", fright: nerve("eyes", hard) - AIMED });
  const panics = (f: FoeFight): number => lineOf(f, 0).panic;

  it.each([[false, BUTT.regular], [true, BUTT.hard]] as const)("butts whoever runs in while it is loose, and that one pushes harder (hard %s)", (hard, more) => {
    const g = playIn(foeFight([near(hard), "goat"], ["surprise"], { hard }), 0, 0);
    expect([inside(g), panics(g), lineOf(g, 1).inCage]).toEqual([[0], more, false]);
    expect(g.signs).toEqual([{ foe: g.things[1], kind: "butts", on: { thing: g.things[0] }, n: more }]);
  });

  it("butts nobody once it is in the cage itself, and nobody who was in there before", () => {
    const g = playIn(foeFight([near(), caged("goat")], ["surprise"]), 0, 0);
    expect([[...inside(g)].sort(), panics(g), kinds(g)]).toEqual([[0, 1], 0, []]);
    const late = playIn(foeFight([caged("eyes"), { key: "goat", fright: nerve("goat") - AIMED }], ["surprise"]), 0, 1);
    expect([[...inside(late)].sort(), panics(late)]).toEqual([[0, 1], HEARD]);
  });

  it("two of them butt twice", () => expect(panics(playIn(foeFight([near(), "goat", "goat"], ["surprise"]), 0, 0))).toBe(2 * BUTT.regular));
});

describe("SCP-3579, Same Alligator", () => {
  it("a card aimed at one lands on every one that is loose, whichever he aims at, and its noise reaches each once", () => {
    for (const at of [0, 1, 2]) expect(frights(playIn(foeFight(["gator", "gator", "gator"], ["surprise"]), 0, at))).toEqual([AIMED, AIMED, AIMED]);
    const beside = playIn(foeFight(["eyes", "gator", "gator"], ["surprise"]), 0, 1);
    expect(frights(beside)).toEqual([HEARD, AIMED, AIMED]);
  });

  it("they break together, and all of them want their bars at that door", () => {
    const near: ThingPut = { key: "gator", fright: 28 - AIMED };
    const g = playIn(foeFight([near, near, near], ["surprise"], { bars: 24 }), 0, 1);
    expect([[...inside(g)].sort(), viewOf(g).push]).toEqual([[0, 1, 2], 24]);
    expect(asShown(g)).toMatchObject({ does: "shut", heads: 3 });
  });

  it("one in the cage takes nothing aimed at the others, and one aimed at somebody else is for that one alone", () => {
    const g = playIn(foeFight([caged("gator"), "gator", "gator"], ["surprise"]), 0, 1);
    expect([lineOf(g, 0).panic, frights(g).slice(1)]).toEqual([HEARD, [AIMED, AIMED]]);
    expect(frights(playIn(foeFight(["eyes", "gator", "gator"], ["surprise"]), 0, 0))).toEqual([AIMED, HEARD, HEARD]);
  });

  it("a prize given to one is held by all: none of them makes its move", () => {
    const f = foeFight(["gator", "gator", "gator"], ["prize"]);
    expect(asShown(f).lost).toBe(21);
    expect(asShown(playIn(f, 0, 2)).lost).toBe(0);
  });

  it("a card that swaps two swaps the one he aimed at alone", () => {
    const g = playIn(foeFight([caged("eyes"), "gator", "gator", "gator"], ["switcheroo"], { bars: 20 }), 0, 2);
    expect([inside(g), frights(g)[1], frights(g)[3]]).toEqual([[2], 0, 0]);
  });

  it("a card that pays pays each of them, and is refused where that is more than he has", () => {
    const rich = (gold: number): FoeFight => {
      const f = foeFight(["gator", "gator", "gator"], ["pay_you_to_get_in"]);
      return { ...f, s: edit(f.s, (es) => void (es.run.gold = gold), f.game) };
    };
    // 28 of nerve at 1 for every 3 is 10 each.
    const g = playIn(rich(30), 0, 1);
    expect([[...inside(g)].sort(), g.s.run.gold]).toEqual([[0, 1, 2], 0]);
    expect(() => playIn(rich(29), 0, 1)).toThrow();
  });
});

describe("SCP-3899, the Night Truck", () => {
  it("pushes the bars from outside once something is in the cage, and the same once in there", () => {
    expect(viewOf(foeFight(["truck", "eyes"])).push).toBe(0);
    const f = foeFight(["truck", caged("eyes")], [], { bars: 21 });
    expect([viewOf(f).push, lineOf(f, 0).leans]).toEqual([21, true]);
    expect(viewOf(foeFight([caged("truck"), caged("eyes")])).push).toBe(21);
    const shut = asShown(f);
    expect([shut.does, shut.heads, lineOf(shut.after, 0).inCage]).toEqual(["shut", 1, false]);
    expect(asShown(foeFight(["truck", caged("eyes")], [], { bars: 20 })).does).toBe("burst");
  });
});

describe("SCP-1568, the Boat Crab", () => {
  it("takes back whoever ran in last before the bars are counted, and nobody from inside", () => {
    const f = foeFight(["crab", caged("monitor"), caged("squid")], [], { bars: 14 });
    const turn = asShown(f);
    expect(turn.said).toEqual(["SCP-1568 takes SCP-7566 back out of the cage."]);
    expect([turn.does, turn.heads, lineOf(turn.after, 2)]).toMatchObject(["shut", 1, { fright: 8, inCage: false }]);
    expect(asShown(foeFight([caged("crab"), caged("monitor"), "eyes"], [], { bars: 30 })).signs).toEqual([]);
  });

  it("is too slow for a door a card shuts in the middle of his turn", () => {
    const f = playIn(foeFight(["crab", caged("monitor")], ["slam"], { bars: 20 }), 0);
    expect([cage(f).cells.map((c) => c.heads), f.signs]).toEqual([[1], []]);
  });
});

describe("SCP-9192, the Puddle Pig", () => {
  const near = (hand: readonly Entry[], opts: FoeFightOpts = {}) => foeFight([{ key: "squonk", fright: 6 }, "eyes"], hand, opts);

  it("melts as it breaks: out of the cage, with no extra push for what goes past, and it still makes its move", () => {
    const g = playIn(near(["surprise", "surprise"], { bars: 5 }), 0, 0);
    expect([inside(g), kinds(g), lineOf(g, 0)]).toMatchObject([[], ["tomorrow"], { fright: 10, panic: 0, waits: true }]);
    const more = playIn(g, 1, 0);
    expect([inside(more), lineOf(more, 0).panic]).toEqual([[], 0]);
    expect(asShown(more).lost).toBe(4 + 8);
  });

  it("runs in with the next turn's first card, whatever that is, and the bars left up overnight shut it in", () => {
    const day = next(asShown(playIn(near(["surprise"], { bars: 5 }), 0, 0)).after);
    expect(inside(day)).toEqual([]);
    const g = playIn(day, 0);
    expect([inside(g), viewOf(g).push]).toEqual([[0], 5]);
    expect(asShown(g)).toMatchObject({ does: "shut", heads: 1 });
  });
});
