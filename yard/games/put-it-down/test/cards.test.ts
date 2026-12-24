// What each key does, by what the player sees happen.

import { describe, expect, test } from "vitest";
import { words } from "../content/words.ts";
import { type End, type Fight, heldBy, lowBy } from "../fight/beam.ts";
import { CARDS } from "../fight/cards.ts";
import { costNow, door, whyNot } from "../fight/door.ts";
import { type One, act, landing, wants } from "./landing.ts";

const place = (f: Fight, id: string): number | undefined => f.who.find((w) => w.id === id)?.place;
/** These people, and a hand of this key; with it played, at somebody or an end where it asks. */
const with1 = (key: string, who: readonly One[], at = "", h: readonly [number, number] = [7, 7]): Fight => act({ ...landing(h, who, [key, "brace", "brace", "brace"]), hand: ["c1"], breath: [4, 4] }, `play:c1${at}`);
const quietly = (f: Fight): Fight => ({ ...f, who: f.who.map((w) => ({ ...w, plan: null })) });

test("every key says what it does, before and after it is tuned, and no two do the same", () => {
  const says = Object.keys(CARDS).filter((id) => CARDS[id]!.build !== "curse").flatMap((id) => [0, 1].map((level) => ((c) => `${CARDS[id]!.by} ${c.cost} ${c.text}`)(words.card(id, level))));
  expect(new Set(says).size).toBe(says.length);
  for (const id of Object.keys(CARDS)) expect(words.name(id), id).not.toBe(id);
});

// Seven of the first ten keys once did what the hand does for nothing, and the keys did not matter (12-24).
test("no key tips the piano: that is the hand's", () => {
  for (const id of Object.keys(CARDS).filter((x) => CARDS[x]!.build !== "curse")) for (const plus of ["", "+"]) {
    const f = { ...landing([7, 7], [["sitter", 2, 90], ["crate", 5], ["widow", 7, 90]], [`${id}${plus}`]), breath: [4, 4] as [number, number] };
    const a = door.legal(f).find((x) => x.kind === "play")!;
    expect([id, door.step(f, a).state.h]).toEqual([id, [7, 7]]);
  }
});

test("keys are paid with the black keys, 2 of his and 2 of hers a turn, and what one carries with is not touched", () => {
  const f = act(landing([7, 7], [["sitter", 4]], ["brace", "brace", "brace", "grip"]), "play:c1");
  expect([f.breath, f.arms, heldBy(f, 0)]).toEqual([[1, 2], [6, 5], 9]);
  const g = act(f, "play:c2");
  expect([g.breath, whyNot(g, "c3"), whyNot(g, "c4")]).toEqual([[0, 2], "It costs him 1, and he can spend 0 more this turn.", null]);
});

describe("the first ten", () => {
  test("Shove: 3 places away from the nearer end, 4 off him for each and off whoever he runs into, handed on by whoever has somebody right before him, and not where a crate is in the way", () => {
    expect(((f) => [place(f, "sitter"), place(f, "aunt"), wants(f)])(with1("shove", [["sitter", 1, 60], ["aunt", 2, 60]], "@w1"))).toEqual([1, 5, { sitter: 60, aunt: 48 }]);
    expect(((f) => [place(f, "sitter"), wants(f)])(with1("shove", [["sitter", 1, 60], ["widow", 8, 60]], "@w1"))).toEqual([4, { sitter: 48, widow: 60 }]);
    expect(((f) => [place(f, "sitter"), wants(f)])(with1("shove", [["sitter", 1, 60], ["widow", 3, 60]], "@w1"))).toEqual([2, { sitter: 56, widow: 56 }]);
    expect(whyNot(landing([7, 7], [["sitter", 1, 60], ["crate", 2]], ["shove"]), "c1")).toBe("A crate is in the way of every one of them.");
  });
  test("Toolbox: a crate rolls through everybody, 20 and its way off each", () => {
    const f = act(with1("toolbox", [["night", 4, 90], ["widow", 6, 90]], "@e0"), "lift:1=5");
    expect(wants(f)).toEqual({ night: 90 - 20 - 4 * 2, widow: 90 - 20 - 6 * 2 - 3 * 2 });
    expect(f.who.some((w) => w.id === "crate")).toBe(false);
  });
  test("Floor Wax: every slide counts 3 places more", () => expect(wants(act(with1("wax", [["sitter", 4, 60]]), "lift:1=5"))).toEqual({ sitter: 60 - 8 * 2 }));
  test("In the Middle: they sit where they weigh on nobody", () => expect(["sitter", "aunt"].map((id) => place(with1("middle", [["sitter", 0], ["aunt", 8]]), id)).sort()).toEqual([3, 4]));
  test("Get On Then: whoever fell is on it again, and it can be tipped once more", () => {
    const f = act({ ...landing([7, 7], [["sitter", 4, 90]], ["geton"]) }, "lift:1=3");
    const g = act(f, "play:c1");
    expect([place(f, "sitter"), place(g, "sitter"), g.tips]).toEqual([-1, 8, 1]);
  });
});

describe("there and back", () => {
  test("Over to You: everybody and everything changes ends", () => expect(((f) => [place(f, "sitter"), place(f, "crate")])(with1("overto", [["sitter", 1], ["crate", 6]]))).toEqual([7, 2]));
  test("And Again: a second slide of the same one counts 12 places more", () => {
    const once = act({ ...with1("again", [["sitter", 4, 90]]), shut: [true, true], tips: 2, hold: [9, 9] }, "lift:1=5");
    expect(wants(once)).toEqual({ sitter: 90 - 4 * 2 });
    expect(wants(act(once, "lift:0=5"))).toEqual({ sitter: 82 - (8 + 12) * 2 });
  });
  test("To and Fro: a pull the other way counts 14 places more, the first one and one the same way none", () => {
    const f = with1("rock", [["sitter", 4, 90]]);
    const to = act({ ...f, shut: [false, true] }, "lift:1=5");
    expect(wants(to)).toEqual({ sitter: 82 });
    const next = act(quietly(to), "end");
    next.who[0]!.place = 4;
    expect(wants(act({ ...next, hold: [9, 9] }, "lift:0=5"))).toEqual({ sitter: 82 - 19 * 2 });
    expect(wants(act(next, "lift:1=5"))).toEqual({ sitter: 82 - 5 * 2 });
  });
  test("As We Were: whoever was on it when the turn began stands there again, and what he lost stays lost", () => {
    const f = act({ ...landing([7, 7], [["sitter", 3, 90], ["boy", 6, 90]], ["aswere"]), hold: [9, 9] }, "lift:1=5"), g = act(f, "play:c1");
    expect([place(g, "sitter"), place(g, "boy"), g.tips, wants(g)]).toEqual([3, 6, 1, wants(f)]);
  });
  test("Foot Against It: nothing falls off her end, and it can be tipped back", () => {
    const f = act(with1("foot", [["sitter", 4, 90]]), "lift:1=5");
    expect([place(f, "sitter"), f.tips]).toEqual([8, 1]);
  });
});

describe("crates", () => {
  test("Coming Through and Long Way Down add to a hit", () => {
    // He sleeps, and lies where he lay.
    const hit = (f: Fight): number => 90 - wants(act({ ...f, hold: [9, 9] }, "lift:1=5"))["night"]!;
    const f = landing([7, 7], [["night", 4, 90], ["crate", 0]], ["longway", "longway"]);
    expect(hit(f)).toBe(20 + 4 * 2);
    expect(hit(act(f, "play:c1"))).toBe(20 + 4 * 2 + 29);
    expect(hit({ ...f, just: { ...f.just, crash: 14 } })).toBe(20 + 4 * 2 + 14);
  });
  test("Round Again: a crate that fell off is on the other end when the turn is over", () => {
    const f = act(act(with1("round", [["sitter", 4, 90]], "@e0"), "lift:1=5"), "end");
    expect(place(f, "crate")).toBe(0);
  });
  test("Counterweight: an end can hang 2 rungs low for nothing", () => expect(lowBy(act(with1("counter", [["sitter", 1]], "@e1"), "lift:1=3"), 1)).toBe(2));
  test("Crate Under It carries 3 there for the rest of the fight", () => {
    const f = with1("prop", [["sitter", 4]], "@e1");
    expect([heldBy(f, 1), heldBy(act(f, "end"), 1), f.gone]).toEqual([8, 8, []]);
  });
});

describe("sitting together", () => {
  test("Play Something: 11 for each one who sits there, off all of them", () => expect(wants(with1("play", [["sitter", 1, 60], ["aunt", 4, 60], ["crate", 7]]))).toEqual({ sitter: 38, aunt: 38 }));
  test("Quiet Now: whoever is on it does nothing", () => {
    const f = act(with1("quiet", [["sitter", 4, 60], ["widow", 5, 60]]), "end");
    expect([f.who[0]!.weight, wants(f)]).toEqual([3, { sitter: 60, widow: 60 }]);
  });
  test("Keep Playing takes 10 more each time a turn ends", () => {
    const f = act(with1("tune", [["sitter", 4, 90]]), "end");
    expect([wants(f), wants(act(f, "end"))]).toEqual([{ sitter: 68 }, { sitter: 36 }]);
  });
});

describe("a steep fall", () => {
  test("Heave and Hoist take an end up again for nothing, and Let It Drop its first 2 rungs", () => {
    const low = (key: string, e: End): number => lowBy(act(with1(key, [["sitter", 4]]), `lift:${e}=1`), e);
    expect([low("heave", 0), low("heave", 1), low("hoist", 1), low("drop", 0), low("drop", 1)]).toEqual([0, 6, 0, 4, 4]);
  });
  test("Boo and Near Enough: he slides where he would have held on", () => {
    expect(wants(act(landing([7, 7], [["night", 4, 90]]), "lift:1=5"))).toEqual({ night: 90 });
    expect(wants(act(with1("startle", [["night", 4, 90]], "@w1"), "lift:1=5"))).toEqual({ night: 90 - 11 * 2 });
    expect(wants(act(with1("near", [["night", 4, 90]]), "lift:1=5"))).toEqual({ night: 80 });
  });
  test("Shoulder In: the next who fall off get on at the other end", () => expect(place(act(act(with1("shoulder", [["sitter", 4, 90]]), "lift:1=5"), "end"), "sitter")).toBe(0));
  test("Stand Back: they stand together at her end", () => expect(((f) => [place(f, "sitter"), place(f, "aunt")])(with1("aside", [["sitter", 1], ["aunt", 4]]))).toEqual([7, 8]));
  test("Give It a Shake: 17 off everybody, and nobody holds on", () => expect(wants(act(with1("shake", [["night", 4, 90]]), "lift:1=5"))).toEqual({ night: 90 - 17 - 10 }));
  test("I've Got It: what he can carry she can carry too", () => expect(heldBy(with1("gotit", [["sitter", 4]]), 1)).toBe(11));
});

describe("rungs spent", () => {
  test("Ease It Down: what nobody carries breaks half as many", () => expect(act(with1("ease", [["sitter", 8], ["aunt", 7]]), "end").reach).toEqual([8, 7]));
  test("Never Mind My Back: a rung for 2 more to spend, and never the last one", () => {
    const f = with1("myback", [["sitter", 4]]);
    expect([f.reach, f.breath]).toEqual([[7, 8], [6, 4]]);
    expect(((g) => door.over(g))(with1("myback", [["sitter", 4]]))).toBe(null);
  });
  test("All You've Got: 1 more to spend for each now, 1 less next turn, and only then", () => {
    const f = with1("allgot", [["sitter", 4]]), next = act(f, "end");
    expect([f.breath, next.breath, act(next, "end").breath]).toEqual([[5, 5], [1, 1], [2, 2]]);
  });
  test("Already Scratched: a place more for every 3 broken rungs", () => expect(wants(act({ ...with1("worn", [["sitter", 4, 60]]), reach: [5, 5] }, "lift:1=5"))).toEqual({ sitter: 60 - 7 * 2 }));
});

// One key alone in a thin deck came back for ever (cards.md, "the turn without end").
test("a key that comes back in the turn it was played in costs 1 more each time", () => {
  let f: Fight = { ...landing([7, 7], [["sitter", 4]], ["overto"]), breath: [1, 2] };
  f = act(f, "play:c1");
  expect([f.hand, costNow(f, "c1")]).toEqual([["c1"], [1, 0]]);
  f = act(f, "play:c1");
  expect([costNow(f, "c1"), whyNot(f, "c1")?.includes("played this turn already")]).toEqual([[2, 0], true]);
  expect(costNow(act(f, "end"), "c1")).toEqual([0, 0]);
});
