// What each key does, by what the player sees happen.

import { describe, expect, test } from "vitest";
import { words } from "../content/words.ts";
import { BUMP, type End, type Fight, furtherNow, heldBy, lowBy } from "../fight/beam.ts";
import { CARDS } from "../fight/cards.ts";
import { comesTo, costNow, door, nowOf, whyNot } from "../fight/door.ts";
import { type One, act, landing, wants } from "./landing.ts";

/** The numbers a payoff is written with: so much once, and so much for each it counts. */
const pays = (id: string): readonly [once: number, each: number] => ((u) => [Number(u["n"]), Number(u["each"])] as const)(words.face(id, 0).does[0]!);

/** Keep Playing alone, and with one more key with music. */
const [TUNE, TUNES] = (({ n, more }) => [n, n + more])(words.face("tune", 0).does[0] as unknown as { readonly n: number; readonly more: number }) as [number, number];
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
    const f = { ...landing([7, 7], [["sitter", 2, 90], ["aunt", 4, 90], ["crate", 5], ["widow", 7, 90]], [`${id}${plus}`]), breath: [4, 4] as [number, number], made: { swing: 1, crate: 1, music: 1, rung: 1 } };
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
  test("One More Crate: a crate rolls through everybody, 20 and its way off each", () => {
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
  const [MORE] = [Number(words.face("again", 0).does[0]!["n"])];
  test("And Again: every slide after the first of a turn counts more, whoever slides and whatever made him", () => {
    const once = act({ ...with1("again", [["sitter", 4, 200]]), shut: [true, true], tips: 2, hold: [9, 9] }, "lift:1=5");
    expect(wants(once)).toEqual({ sitter: 200 - 4 * 2 });
    expect(wants(act(once, "lift:0=5"))).toEqual({ sitter: 192 - (8 + MORE) * 2 });
    // A stranger threw after a SHOVE and could not tell whether it was a second one (12-24): it is, for all of them.
    const f = landing([7, 7], [["sitter", 1, 200], ["aunt", 7, 200]], ["again", "shove"]), shoved = act(act(f, "play:c1"), "play:c2@w1");
    expect(wants(shoved)).toEqual({ sitter: 200 - 3 * 4, aunt: 200 });
    // The aunt goes one place to her end, and the man behind her comes 3 places and runs into her.
    const thrown = act({ ...shoved, shut: [true, true] }, "lift:1=5");
    expect(wants(thrown)).toEqual({ aunt: 200 - (1 + MORE) * 2 - (3 + MORE) * 2, sitter: 188 - (3 + MORE) * 2 });
    // Within one throw it is every one after the first of them; and played after the first slide it counts at once.
    const both = act({ ...act(f, "play:c1"), shut: [true, true] }, "lift:1=5");
    expect(wants(both)).toEqual({ aunt: 200 - 1 * 2 - (6 + MORE) * 2, sitter: 200 - (6 + MORE) * 2 });
    const late = act(act(f, "play:c2@w1"), "play:c1");
    expect([late.slid, furtherNow(late), furtherNow(act(late, "end"))]).toEqual([true, MORE, 0]);
  });
  test("Shove says on itself what it comes to now, and that is what it takes", () => {
    const f = landing([7, 7], [["sitter", 1, 400]], ["rock", "geton", "foot", "again", "shove", "shove"]), says = (g: Fight, uid: string): number => nowOf(g, uid)!.n;
    expect(says(f, "c5")).toBe(12);
    const to = act(f, "play:c1"), first = act({ ...to, breath: [4, 4] }, "play:c5@w1");
    expect(says(to, "c5")).toBe(400 - wants(first)["sitter"]!);
    const more = act(first, "play:c4");
    expect([nowOf(to, "c4")!.n, nowOf(first, "c4")!.n]).toEqual([0, MORE]);
    expect(says({ ...more, who: more.who.map((w) => ({ ...w, place: 1 })) }, "c6")).toBe(wants(more)["sitter"]! - wants(act({ ...more, who: more.who.map((w) => ({ ...w, place: 1 })) }, "play:c6@w1"))["sitter"]!);
  });
  test("To and Fro: every slide counts so many places more, and more again for each key after the first in the deck that lets one throw once more", () => {
    const slid = (...keys: readonly string[]): number => 200 - wants(act(act({ ...landing([7, 7], [["sitter", 4, 200]], ["rock", ...keys]), shut: [true, true] }, "play:c1"), "lift:1=5"))["sitter"]!, [n, each] = pays("rock");
    expect([slid("brace"), slid("geton"), slid("geton", "foot+", "brace")]).toEqual([(4 + n) * 2, (4 + n) * 2, (4 + n + each) * 2]);
  });
  test("a swing is a throw the other way than the one before", () => {
    const to = act({ ...landing([7, 7], [["sitter", 4, 200]]), shut: [true, true], tips: 4 }, "lift:1=5"), fro = act(to, "lift:0=5");
    // The same way again is none, and what was counted stays.
    const same = act({ ...fro, who: fro.who.map((w) => ({ ...w, place: 4 })) }, "lift:0=4");
    expect([to.made.swing, fro.made.swing, same.made.swing]).toEqual([0, 1, 1]);
  });
  test("a pull that moves nobody is no swing, whichever way it goes", () => {
    const f = { ...landing([7, 7], [["night", 4, 90]]), lean: 1 };
    expect(act(f, "lift:1=5").made.swing).toBe(0);
  });
  test("Seasick: so much off everybody on it, and more for each swing", () => {
    const f = { ...landing([7, 7], [["sitter", 4, 90], ["widow", 5, 90]], ["seasick"]) }, [n, each] = pays("seasick");
    expect(wants(act(f, "play:c1"))).toEqual({ sitter: 90 - n, widow: 90 - n });
    expect(wants(act({ ...f, made: { ...f.made, swing: 3 } }, "play:c1"))).toEqual({ sitter: 90 - n - 3 * each, widow: 90 - n - 3 * each });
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
  test("Coming Through and Mind Your Heads add to a hit", () => {
    // He sleeps, and lies where he lay.
    const hit = (f: Fight): number => 300 - wants(act({ ...f, hold: [9, 9] }, "lift:1=5"))["night"]!;
    const f = landing([7, 7], [["night", 4, 300], ["crate", 0]], ["longway", "toolbox", "prop", "brace"]), long = act(f, "play:c1");
    expect(hit(f)).toBe(20 + 4 * 2);
    expect(hit({ ...f, just: { ...f.just, crash: 14 } })).toBe(20 + 4 * 2 + 14);
    // Mind Your Heads: so much, more for each key after the first in the deck with a crate, and no more for those that have fallen.
    const [n, each] = pays("longway");
    expect([hit(long), hit({ ...long, made: { ...long.made, crate: 1 } })]).toEqual([28 + n + each, 28 + n + each]);
  });
  test("a crate of ours hits whoever stands right beside where it comes down, once more with Mind Your Heads, and nobody else", () => {
    const f = landing([7, 7], [["sitter", 1, 300], ["aunt", 3, 300]], ["toolbox", "longway"]), end = (g: Fight, e: string) => wants(act(g, `play:c1@${e}`));
    expect([end(f, "e0"), end(f, "e1")]).toEqual([{ sitter: 300 - BUMP, aunt: 300 }, { sitter: 300, aunt: 300 }]);
    const [n] = pays("longway");
    expect(end(act(f, "play:c2"), "e0")).toEqual({ sitter: 300 - BUMP - n, aunt: 300 });
  });
  test("Mind Your Heads does nothing for one who runs into another", () => {
    const f = with1("longway", [["sitter", 2, 200], ["night", 4, 200]]);
    expect(wants(act({ ...f, made: { ...f.made, crate: 3 }, shut: [true, true] }, "lift:1=5"))["night"]).toBe(200 - 2);
  });
  test("a crate that goes off an end is counted, one that lies there or is stopped is not", () => {
    const f = landing([7, 7], [["sitter", 4, 200], ["crate", 0], ["crate", 1]]);
    expect([f.made.crate, act(f, "lift:1=5").made.crate, act({ ...f, shut: [true, true] }, "lift:1=5").made.crate]).toEqual([0, 2, 0]);
  });
  test("Stand Back: they stand back from the end one chooses, and a crate is there", () => {
    const f = with1("aside", [["sitter", 1], ["aunt", 4]], "@e0");
    expect([place(f, "sitter"), place(f, "aunt"), place(f, "crate")]).toEqual([7, 8, 0]);
  });
  test("Round Again: a crate that fell off is on the other end when the turn is over", () => {
    const f = act(act(with1("round", [["sitter", 4, 90]], "@e0"), "lift:1=5"), "end");
    expect(place(f, "crate")).toBe(0);
  });
  test("Counterweight: an end can hang 2 rungs low for nothing", () => expect(lowBy(act(with1("counter", [["sitter", 1]], "@e1"), "lift:1=3"), 1)).toBe(2));
  test("Crate Under It carries 2 there for the rest of the fight", () => {
    const f = with1("prop", [["sitter", 4]], "@e1");
    expect([heldBy(f, 1), heldBy(act(f, "end"), 1), f.gone]).toEqual([7, 7, []]);
  });
});

describe("sitting together", () => {
  test("Play Something: 14 for each one who sits there, off all of them", () => expect(wants(with1("play", [["sitter", 1, 60], ["aunt", 4, 60], ["crate", 7]]))).toEqual({ sitter: 60 - 28, aunt: 60 - 28 }));
  test("Lullaby: 8 off everybody on it, and whoever is on it does nothing", () => {
    const f = act(with1("quiet", [["sitter", 4, 60], ["widow", 5, 60]]), "end");
    expect([f.who[0]!.weight, wants(f)]).toEqual([3, { sitter: 52, widow: 52 }]);
  });
  test("Keep Playing: music each time a turn ends, so much off everybody on it, and more for each key in the deck with music after itself", () => {
    const { n: once, more: each } = words.face("tune", 0).does[0] as unknown as { readonly n: number; readonly more: number }, after = (...keys: readonly string[]): Fight => act(act(landing([7, 7], [["sitter", 4, 200]], ["tune", ...keys]), "play:c1"), "end");
    expect([wants(after("brace")), after().made.music, wants(after("hum", "encore", "seasick")), wants(act(after("hum"), "end"))]).toEqual([{ sitter: 200 - once }, 1, { sitter: 200 - once - 2 * each }, { sitter: 200 - 2 * (once + each) }]);
  });
  test("Play Something, Hum Along, Lullaby and Encore are music, and Seasick is none", () => {
    const after = (id: string): number => ((f) => act({ ...f, made: { ...f.made, music: 2, swing: 2 } }, "play:c1").made.music)(landing([7, 7], [["sitter", 4, 200]], [id]));
    expect(["play", "hum", "quiet", "encore", "seasick"].map(after)).toEqual([3, 3, 3, 3, 2]);
  });
  test("Encore: so much off everybody on it, and more for each time there was music before it", () => {
    const f = landing([7, 7], [["sitter", 4, 200], ["widow", 5, 200]], ["encore", "encore"]), [n, each] = pays("encore");
    const once = act({ ...f, breath: [4, 4] }, "play:c1");
    expect([wants(once), wants(act(once, "play:c2"))]).toEqual([{ sitter: 200 - n, widow: 200 - n }, { sitter: 200 - 2 * n - each, widow: 200 - 2 * n - each }]);
  });
});

describe("a steep fall", () => {
  test("Heave takes the end up again for nothing that was chosen, and Let It Hang the first 2 rungs of either", () => {
    const low = (key: string, e: End, aim = ""): number => lowBy(act(with1(key, [["sitter", 4]], aim), `lift:${e}=1`), e);
    expect([low("heave", 0, "@e0"), low("heave", 1, "@e0"), low("heave", 0, "@e1"), low("heave", 1, "@e1"), low("drop", 0), low("drop", 1)]).toEqual([0, 6, 6, 0, 4, 4]);
  });
  test("Boo and Near Enough: he slides where he would have held on", () => {
    expect(wants(act(landing([7, 7], [["night", 4, 90]]), "lift:1=5"))).toEqual({ night: 90 });
    expect(wants(act(with1("startle", [["night", 4, 90]], "@w1"), "lift:1=5"))).toEqual({ night: 90 - 11 * 2 });
    expect(wants(act(with1("near", [["night", 4, 90]]), "lift:1=5"))).toEqual({ night: 80 });
  });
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
  test("All You've Got: a rung, for 1 more to spend for each now and 1 less next turn, and only then", () => {
    const f = with1("allgot", [["sitter", 4]]), next = act(f, "end");
    expect([f.reach, f.breath, next.breath, act(next, "end").breath]).toEqual([[7, 8], [5, 5], [1, 1], [2, 2]]);
  });
  test("Just for a Second: a rung for one more throw", () => expect(((f) => [f.reach, f.tips])(with1("second", [["sitter", 4]]))).toEqual([[7, 8], 2]));
  test("a rung a key broke is counted, one that broke under a weight is not", () => {
    const f = with1("myback", [["sitter", 8], ["widow", 7]]), next = act(f, "end");
    expect([f.made.rung, next.reach[0] + next.reach[1] < 15, next.made.rung]).toEqual([1, true, 1]);
  });
  test("Already Scratched: both carry 1 more, and 1 more for each key in the deck that breaks a rung", () => {
    const held = (...keys: readonly string[]): readonly number[] => ((g) => [heldBy(g, 0), heldBy(g, 1)])(act(landing([7, 7], [["sitter", 4]], ["worn", ...keys]), "play:c1"));
    expect([held("brace"), held("myback", "second", "brace")]).toEqual([[7, 6], [9, 8]]);
  });
  test("Look What You Did: so much off everybody on it, and more for each rung a key broke", () => {
    const f = landing([7, 7], [["sitter", 4, 200]], ["guilt"]), [n, each] = pays("guilt");
    expect(wants(act({ ...f, made: { ...f.made, rung: 2 } }, "play:c1"))).toEqual({ sitter: 200 - n - 2 * each });
  });
});

// Chosen for a whole fight, and drawn in the third of its four turns: a deck could be about nothing (12-24).
test("what holds for the whole fight lies in the first hand, besides the five that are drawn, and says what it comes to with this deck", () => {
  const deck = ["brace", "brace", "shove", "shove", "toolbox", "grip", "grip", "wax", "middle", "geton", "tune", "hum", "straps"].map((id, i) => ({ uid: `c${i}`, id, level: 0 }));
  for (const seed of [1, 2, 3, 4]) {
    const f = door.start({ seed, act: 1, rank: "fight", group: "lunch", foes: ["sitter"], deck, artifacts: [], health: 16, healthMax: 16, own: undefined, rules: landing([7, 7], []).rules });
    expect([f.hand.length, f.hand.includes("c10"), f.hand.includes("c12")]).toEqual([7, true, true]);
  }
  expect([comesTo("tune", 0, deck), comesTo("tune", 0, []), comesTo("hum", 0, deck)]).toEqual([TUNES, TUNE, null]);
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
