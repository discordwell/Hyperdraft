// The small fry of the first hallways (2026-12-24; mechanics/cage/foes, a file each): ten lesser-known numbers, each with one
// rule. What is shown before a turn's end is what happens (`asShown`), and a rule does what its sentence says and no more.

import { describe, expect, it } from "vitest";
import { game as pack } from "../../content/index.ts";
import { BROOD } from "../../mechanics/cage/foes/gull.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, edit, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));
const bars = (f: FoeFight): number => viewOf(f).bars;
const kinds = (x: { readonly signs: readonly { readonly kind: string }[] }): readonly string[] => x.signs.map((s) => s.kind);
const money = (f: FoeFight): number => f.s.run.gold;
/** The fight on his next turn, with the hand he was dealt. */
const next = (f: FoeFight): FoeFight => ({ ...f, hand: read(f.s, f.game).enc.piles.hand.map((c) => c.uid) });
/** Ends the turn, as shown, and gives the next one. */
const turn = (f: FoeFight): FoeFight => next(asShown(f).after);
const won = (f: FoeFight): boolean => f.s.screen.screen !== "encounter" || f.s.screen.enc.outcome === "victory";

describe("SCP-4743, Screaming Balloons", () => {
  it("pops as it breaks: Loud 2 on everyone else, in the cage too, and never on itself", () => {
    const f = foeFight([{ key: "balloons", fright: 3 }, "balloons", { key: "hut", in: true }], ["surprise"], { bars: 20 });
    const g = playIn(f, 0, 0);
    expect(g.signs.find((s) => s.kind === "pops")).toEqual({ foe: f.things[0], kind: "pops", on: { thing: f.things[0] }, n: 2 });
    // Its own Fright is the card's: 5 aimed and 1 loud, on 3.
    expect([lineOf(g, 0).fright, lineOf(g, 1).fright, lineOf(g, 2).panic]).toEqual([9, 3, 3]);
    expect(inside(g)).toEqual([2, 0]);
  });

  it("one pops the next: a single card brings in all three, each a scream of its own", () => {
    const near: ThingPut = { key: "balloons", fright: 4 };
    const g = playIn(foeFight([near, near, near], ["surprise"], { bars: 20 }), 0, 0);
    expect(g.signs.filter((s) => s.kind === "pops")).toHaveLength(3);
    expect(inside(g)).toEqual([0, 1, 2]);
    expect(asShown(g)).toMatchObject({ does: "shut", heads: 3 });
  });

  it("doesn't pop where it goes in without breaking, and its scream is no noise of his turn", () => {
    const paid = playIn(foeFight(["balloons", "balloons"], ["pay_you_to_get_in"]), 0, 0);
    expect([inside(paid), kinds(paid), lineOf(paid, 1).fright]).toEqual([[0], [], 0]);
    const g = playIn(foeFight([{ key: "balloons", fright: 6 }, "balloons"], ["surprise"], { bars: 9 }), 0, 0);
    expect(cageIn(g.s, g.game).noise).toBe(1);
  });
});

describe("SCP-3168, Hen Houses", () => {
  it("each in the cage eats a bar with each card, the bars that card puts up too, and the card that ran it in costs none", () => {
    const f = foeFight([{ key: "hut", fright: 5 }, { key: "hut", in: true }], ["surprise", "put_up_bars", "duck"], { bars: 10 });
    const one = playIn(f, 0, 0), two = playIn(one, 1), three = playIn(two, 2);
    expect(inside(one)).toEqual([1, 0]);
    expect([one, two, three].map(bars)).toEqual([9, 13, 11]);
    expect(two.signs.map((s) => [s.kind, s.n])).toEqual([["eatsBar", 1], ["eatsBar", 1]]);
  });

  it("eats no more than there is, and nothing while it is loose", () => {
    const g = playIn(foeFight([{ key: "hut", in: true }, { key: "hut", in: true }], ["duck"], { bars: 1 }), 0);
    expect([bars(g), kinds(g)]).toEqual([0, ["eatsBar"]]);
    expect(bars(playIn(foeFight(["hut"], ["duck"], { bars: 4 }), 0))).toBe(4);
  });
});

describe("SCP-3092, Sorry Gorillas", () => {
  it("walks into the cage by itself once a hit of its own has got through, and wants its bars at the next door", () => {
    const end = asShown(foeFight(["gorilla"]));
    expect([end.lost, kinds(end)]).toEqual([4, ["sorry"]]);
    expect([inside(end.after), lineOf(end.after, 0).fright, viewOf(end.after).push]).toEqual([[0], 0, 4]);
    // In there it makes no move, and with too few bars it is out again.
    expect(asShown(next(end.after))).toMatchObject({ does: "burst" });
  });

  it("isn't sorry for a hit his Block takes whole, nor for the health a door he holds costs", () => {
    const blocked = asShown(playIn(foeFight(["gorilla"], ["duck"]), 0));
    expect([blocked.lost, kinds(blocked), inside(blocked.after)]).toEqual([0, [], []]);
    const held = asShown(playIn(foeFight(["gorilla", { key: "hut", in: true }], ["duck"], { bars: 1 }), 0), "hold");
    expect([held.lost > 0, kinds(held), inside(held.after)]).toEqual([true, [], []]);
  });
});

describe("SCP-6409, Bowling King", () => {
  it("as it runs in, every pin still loose falls over: out of the fight, in no cell and paid nothing for", () => {
    const f = foeFight(["pin", { key: "pin", fright: 4 }, "pin", { key: "king", fright: 13 }], ["surprise"], { bars: 20 });
    const g = playIn(f, 0, 3);
    // The pin that breaks with the same card runs in before the ball does.
    expect([inside(g), g.signs.filter((s) => s.kind === "topples").map((s) => "thing" in s.on && f.things.indexOf(s.on.thing))]).toEqual([[1, 3], [0, 2]]);
    expect(viewOf(g).things.map((t) => t.name)).toEqual(["Bowling Pin", "SCP-6409"]);
    expect(viewOf(g).pays.rungs.at(-1)).toEqual({ least: 4, most: 4 });
    const was = money(g), end = asShown(g);
    expect([end.does, end.heads, won(end.after), money(end.after) - was]).toEqual(["shut", 2, true, 4]);
  });

  it("leaves them down for good, though the ball gets out again", () => {
    const g = playIn(foeFight(["pin", { key: "king", fright: 13 }], ["surprise"]), 0, 1);
    const end = asShown(g);
    expect([end.does, viewOf(end.after).things.map((t) => t.name)]).toEqual(["burst", ["SCP-6409"]]);
  });
});

describe("SCP-1779, Coin Lizard", () => {
  it("eats 2 prize money after each of its moves and pushes 2 harder, three times, and gives double back as the door shuts", () => {
    let f = foeFight(["lizard"], [], { hp: 200 });
    const had = money(f);
    const seen: (readonly [number, number])[] = [];
    for (let t = 0; t < 4; t++) {
      f = turn(f);
      seen.push([had - money(f), lineOf(f, 0).push]);
    }
    expect(seen).toEqual([[2, 4], [4, 6], [6, 8], [6, 8]]);
    const caged = { ...f, s: edit(f.s, (_es, c) => void ((c.inCage = [f.things[0]!]), (c.bars = 8)), f.game) };
    const end = asShown(caged);
    // Its cell pays 1.
    expect([end.does, kinds(end), money(end.after) - money(caged)]).toEqual(["shut", ["coughsUp"], 13]);
  });

  it("eats what there is, and nothing where its move is taken or there is no prize money", () => {
    const poor = (gold: number, hand: readonly Entry[] = []): FoeFight => {
      const f = foeFight(["lizard"], hand);
      return { ...f, s: edit(f.s, (es) => void (es.run.gold = gold), f.game) };
    };
    expect([money(turn(poor(1))), lineOf(turn(poor(1)), 0).foe?.ate]).toEqual([0, { money: 1, push: 2 }]);
    expect(lineOf(turn(poor(0)), 0).foe?.ate).toBeUndefined();
    expect(money(turn(playIn(poor(9, ["prize"]), 0, 0)))).toBe(9);
  });
});

describe("SCP-7598, Polite Penguin", () => {
  it("explodes on him and on everyone else loose, and whoever breaks runs in and makes no move", () => {
    const f = foeFight(["penguin", { key: "hut", fright: 4 }, "gorilla"], [], { hp: 60 });
    const end = asShown(f);
    expect(end.signs.find((s) => s.kind === "explodes")).toEqual({ foe: f.things[0], kind: "explodes", on: { thing: f.things[0] }, n: 5, to: [f.things[1], f.things[2]] });
    // Its 5 and the gorilla's 4: the house kicks for 4 and did not.
    expect([end.lost, inside(end.after), lineOf(end.after, 2).fright]).toEqual([9, [1, 2], 5]);
  });

  it("waits for a turn when a card is aimed at it, one more card or not, and is 3 bigger for it until it has exploded", () => {
    const f = foeFight(["penguin", "hut"], ["surprise", "surprise"], { hp: 60 });
    const once = playIn(f, 0, 0), twice = playIn(once, 1, 0);
    expect([once.signs, lineOf(twice, 0).foe?.grown, lineOf(twice, 0).foe?.lostBy]).toEqual([[{ foe: f.things[0], kind: "politely", on: { thing: f.things[0] }, n: 8 }], 3, "asked"]);
    const waited = asShown(twice);
    expect([waited.lost, kinds(waited)]).toEqual([4, []]);
    expect(moveOf(waited.after, 0)).toContain("8");
    const blast = asShown(waited.after);
    expect([blast.signs.find((s) => s.kind === "explodes")?.n, blast.lost]).toEqual([8, 8]);
    expect(moveOf(blast.after, 0)).toContain("5");
  });

  it("isn't put off by noise, and Block stops only his share", () => {
    const loud = playIn(foeFight(["penguin", "hut"], ["hello", "duck"]), 0);
    expect(lineOf(loud, 0).foe?.lostBy).toBeUndefined();
    const end = asShown(playIn(loud, 1));
    // 5 of Block for its 5; the house had 4 Fright from the card, so the blast runs it in.
    expect([end.lost, inside(end.after)]).toEqual([0, [1]]);
  });
});

describe("SCP-3198, Pocket Squad", () => {
  it("shoots the nearest loose one in front that is none of its own, and nobody else", () => {
    const f = foeFight(["hands", "scout", "scout"]);
    expect([1, 2].map((i) => lineOf(f, i).foe?.shoots)).toEqual([{ on: f.things[0], n: 5 }, { on: f.things[0], n: 5 }]);
    const end = asShown(f);
    // The shield's own two shots land, and the two squads take him the rest of the way.
    expect([end.lost, kinds(end), inside(end.after)]).toEqual([6, ["shoots", "shoots"], [0]]);
  });

  it("shoots him with nobody there: alone, among its own, or with the one in front in the cage as its move comes", () => {
    expect(asShown(foeFight(["scout", "scout"])).lost).toBe(10);
    expect(asShown(foeFight([{ key: "hands", in: true }, "scout"], [], { bars: 4 }))).toMatchObject({ does: "shut", lost: 5 });
    const out = asShown(foeFight([{ key: "hands", in: true }, "scout"]));
    expect([out.does, kinds(out)]).toEqual(["burst", ["shoots"]]);
  });
});

describe("SCP-3586, One More Gull", () => {
  const hand: readonly Entry[] = ["surprise", "duck", "duck", "duck", "duck"];

  it("the card that runs it in brings none, each after it one, until three have come", () => {
    let f: FoeFight = playIn(foeFight([{ key: "gull", fright: 8 }], hand, { bars: 40 }), 0, 0);
    const heads = [cageIn(f.s, f.game).inCage.length];
    for (let i = 1; i < 5; i++) {
      f = playIn(f, i);
      heads.push(cageIn(f.s, f.game).inCage.length);
    }
    expect(heads).toEqual([1, 2, 3, 4, 4]);
    expect(BROOD).toBe(3);
    const v = viewOf(f);
    expect(v.things.slice(1).map((t) => [t.push, t.foe?.spent])).toEqual([[5, true], [5, true], [5, true]]);
    expect(v.pays.rungs.at(-1)).toEqual({ least: 16, most: 16 });
    expect(asShown(f)).toMatchObject({ does: "shut", heads: 4 });
  });

  // Regression (the gate's probe, 2026-12-24): a card that brought one more took back some of what the fight had come to.
  it("one more of it takes back nothing of what he has done in the fight", () => {
    const { progress } = pack.rules.mechanics!.defining!;
    const f = foeFight([{ key: "gull", in: true }, "clerk"], ["duck"], { bars: 40, before: (_es, c) => void (c.cells.push({ heads: 1, kinds: ["beast_a2_clerk"], classes: ["safe"], row: 0, hundred: false }), (c.written = 3)) });
    const at = (g: FoeFight): number => progress!(read(g.s, g.game), read(g.s, g.game).enc.mech!["cage"]!);
    expect([at(f), at(playIn(f, 0))]).toEqual([1 / 3, 1 / 3]);
  });

  it("loose it brings nobody, and those that came bring nobody once the first is shut in", () => {
    expect(viewOf(playIn(foeFight(["gull"], ["duck"]), 0)).things).toHaveLength(1);
    const two = playIn(foeFight([{ key: "gull", in: true }], ["duck", "hundred_days", "duck"], { bars: 9 }), 0);
    const locked = playIn(two, 1);
    expect(viewOf(locked).things.map((t) => t.foe?.spent)).toEqual([true]);
    expect(viewOf(playIn(locked, 2)).things).toHaveLength(1);
  });
});

describe("SCP-4723, Cats in Suits", () => {
  it("what a card does to the one it is aimed at misses him, and its noise finds him", () => {
    const f = foeFight(["suit", "hut"], ["surprise", "jump_scare", "hello"]);
    const one = playIn(f, 0, 0);
    expect([lineOf(one, 0).fright, lineOf(one, 1).fright, one.signs]).toEqual([1, 1, [{ foe: f.things[0], kind: "overIt", on: { thing: f.things[0] } }]]);
    // 10 at him go over; the 2 for everyone and the noise of 3 do not.
    expect(lineOf(playIn(f, 1, 0), 0).fright).toBe(5);
    expect([kinds(playIn(f, 2)), lineOf(playIn(f, 2), 0).fright]).toEqual([[], 4]);
  });

  it("a card aimed at somebody else still finds that one", () => {
    const f = foeFight(["suit", { key: "gorilla" }], ["surprise"]);
    expect(lineOf(playIn(f, 0, 1), 1).fright).toBe(6);
  });

  it("nothing pays him to walk in, for that goes over the cat too", () => {
    const f = foeFight(["suit"], ["pay_you_to_get_in"]);
    expect(() => playIn(f, 0, 0)).toThrow();
  });
});

describe("SCP-1661, Flying Scrap", () => {
  const put = (row: readonly ThingPut[], opts: FoeFightOpts = {}) => playIn(foeFight(row, ["put_up_bars"], opts), 0);

  it("takes half of a card's bars while one is loose, however many there are, and none from the cage", () => {
    const one = put(["scrap"]), three = put(["scrap", "scrap", "scrap"]);
    expect([bars(one), bars(three)]).toEqual([3, 3]);
    expect(three.signs.map((s) => [s.kind, s.n])).toEqual([["strips", 3]]);
    expect(bars(put([{ key: "scrap", in: true }]))).toBe(6);
    expect(bars(put([{ key: "scrap", in: true }, "scrap"]))).toBe(3);
  });

  it("leaves alone what a card sets up for the next turn", () => {
    const f = playIn(foeFight(["scrap"], ["steel_bars"], { hp: 200 }), 0);
    expect([bars(f), bars(turn(f))]).toEqual([3, 9]);
  });

  // Hammer Down stands beside it in one room, and what each of them took had one number between them.
  it("beside Hammer Down each says its own: his with something in the cage, its own with nothing in there", () => {
    const row: ThingPut[] = ["gate_guard", "scrap"];
    expect(put(row).signs.map((s) => [s.kind, s.n])).toEqual([["strips", 3]]);
    const held = put([...row, { key: "hut", in: true }], { bars: 9 });
    expect(held.signs.map((s) => [s.kind, s.n])).toEqual([["noBars", 6], ["eatsBar", 1]]);
  });
});
