// Five keys of 12-24, by what the player sees happen: Heavier Than He Looks, What a Racket, Nobody Saw That, That'll Do and If He Goes, I Go.

import { describe, expect, test } from "vitest";
import { type Ev, type Fight, MID, type Shown, blowOf, heldBy, people } from "../fight/beam.ts";
import { door, makes, nowOf, upToDate, whyNot } from "../fight/door.ts";
import { KINDS } from "../fight/foes.ts";
import type { FightAct } from "../../../packages/run/src/index.ts";
import { type One, act, landing, wants } from "./landing.ts";

/** These people, all of these keys in the hand, and black keys enough; with the first `play` of them played. */
const hand = (who: readonly One[], ...keys: readonly string[]): Fight => ({ ...landing([7, 7], who, keys), hand: keys.map((_, i) => `c${i + 1}`), breath: [9, 9] });
const held = (who: readonly One[], ...keys: readonly string[]): Fight => keys.reduce((f, _, i) => act(f, `play:c${i + 1}`), hand(who, ...keys));
const events = (f: Fight, key: string): readonly Ev[] => (door.step(f, door.read(f, key) as FightAct).events as readonly Shown[]).flatMap((m) => m.ev ?? []);
const legal = (f: Fight): readonly string[] => door.legal(f).map((a) => a.key);
const LOTS = 600;
/** What each lost by an act. */
const lost = (f: Fight, key: string): Readonly<Record<string, number>> => ((then) => Object.fromEntries(Object.entries(wants(f)).map(([id, n]) => [id, n - (then[id] ?? 0)])))(wants(act(f, key)));

describe("Heavier Than He Looks", () => {
  const two: readonly One[] = [["sitter", 4, LOTS], ["night", 6, LOTS]], { weight } = KINDS["sitter"]!;
  test("whoever is run into loses as many times as much as the other weighs, and who slid loses what he always does", () => {
    const plain = lost(hand(two), "lift:1=5"), heavy = lost(held(two, "heavier"), "lift:1=5"), plus = lost(held(two, "heavier+"), "lift:1=5");
    expect(plain["night"]).toBeGreaterThan(0);
    expect([heavy["night"]! / plain["night"]!, plus["night"]! / plain["night"]!]).toEqual([weight, weight + 1]);
    expect([heavy["sitter"], plus["sitter"]]).toEqual([plain["sitter"], plain["sitter"]]);
  });
  test("so does whom he falls on, by what he weighed as he slid and not by what he weighs once he has fallen", () => {
    const full = (f: Fight): Fight => ({ ...f, who: f.who.map((w) => (w.id === "sitter" ? { ...w, weight: weight + 2 } : w)) }), on: readonly One[] = [["sitter", 4, LOTS], ["keeper", -1, LOTS, 1]];
    expect(lost(full(held(on, "heavier")), "lift:1=5")["keeper"]! / lost(full(hand(on)), "lift:1=5")["keeper"]!).toBe(weight + 2);
  });
  test("a crate weighs 1: plain it hits as ever, tuned twice as hard, in its way and where it comes down", () => {
    const roll: readonly One[] = [["crate", 2], ["night", 6, LOTS], ["widow", -1, LOTS, 0]], lands: readonly One[] = [["night", 1, LOTS]];
    const by = (key: string): number => lost(held(roll, key), "lift:1=5")["night"]! / lost(hand(roll), "lift:1=5")["night"]!;
    const beside = (key: string): number => LOTS - wants(act(act(hand(lands, key, "toolbox"), "play:c1"), "play:c2@e0"))["night"]!;
    expect([by("heavier"), by("heavier+")]).toEqual([1, 2]);
    expect(beside("heavier+")).toBe(2 * beside("heavier"));
  });
  test("it holds for the whole fight; a second one is grey, and a tuned one takes over from a plain one", () => {
    const f = act(hand(two, "heavier", "heavier", "heavier+"), "play:c1");
    expect([whyNot(f, "c2"), whyNot(f, "c3"), blowOf(act(f, "play:c3"), f.who[0]!)]).toEqual(["It holds already.", null, weight + 1]);
    expect(blowOf(act(f, "end"), f.who[0]!)).toBe(weight);
  });
});

describe("What a Racket", () => {
  const crates: readonly One[] = [["night", 1, LOTS], ["crate", 6], ["crate", 7], ["crate", 8]];
  test("each crate that falls off takes 8 off everybody on it, and 8 more than the last one; tuned 12", () => {
    for (const [key, each] of [["racket", 8], ["racket+", 12]] as const) expect(lost(held(crates, key), "lift:1=6")["night"]).toBe(each * (1 + 2 + 3));
  });
  test("it is music: it counts for whatever counts music, and music there was before counts for it", () => {
    const f = act(held(crates, "racket"), "lift:1=6");
    expect([f.made.music, f.made.crate, makes("racket", 0)]).toEqual([3, 3, ["music"]]);
    const before = held(crates, "racket");
    expect(lost({ ...before, made: { ...before.made, music: 2 } }, "lift:1=6")["night"]).toBe(8 * (3 + 4 + 5));
    expect(nowOf({ ...hand(crates, "racket"), made: { ...before.made, music: 2 } }, "c1")!.n).toBe(24);
  });
  test("whoever lies on the floor does not hear it, and two of them add up", () => {
    const f: readonly One[] = [["widow", -1, LOTS, 0], ["night", 1, LOTS], ["crate", 8]];
    expect(lost(held(f, "racket", "racket"), "lift:1=6")).toEqual({ widow: 0, night: 16 });
  });
});

describe("Nobody Saw That", () => {
  const two: readonly One[] = [["sitter", 1, LOTS], ["widow", 3, LOTS]];
  test("either end can be put down on the floor this turn, and in no other", () => {
    expect(legal(hand(two, "nosaw")).filter((k) => k.endsWith("=0"))).toEqual([]);
    expect(legal(held(two, "nosaw")).filter((k) => k.endsWith("=0"))).toEqual(["lift:0=0", "lift:1=0"]);
    expect(legal(act(held(two, "nosaw"), "end")).filter((k) => k.endsWith("=0"))).toEqual([]);
  });
  test("a slide down to it counts twice, tuned three times, and one to a rung over it once", () => {
    const by = (key: string): number => ((f) => (LOTS - wants(act(f, "lift:1=0"))["sitter"]!) / 7)(held([["sitter", 1, LOTS]], key));
    expect([by("nosaw"), by("nosaw+")]).toEqual([2 * 8, 3 * 8]);
    expect(lost(held([["sitter", 1, LOTS]], "nosaw"), "lift:1=2")).toEqual(lost(hand([["sitter", 1, LOTS]]), "lift:1=2"));
  });
  test("the floor carries that end as the turn ends, with everybody there: no rung breaks, and the run goes on", () => {
    const f = act(held(two, "nosaw"), "lift:1=0"), then = act(f, "end"), without = act(act(hand(two), "lift:1=1"), "end");
    expect([door.over(f), f.down, then.reach, then.h]).toEqual([null, null, [8, 8], [7, 7]]);
    expect(without.reach[1]).toBeLessThan(8);
    const weigh = events(f, "end").find((e) => e.t === "weigh")!;
    expect([weigh.t === "weigh" && weigh.rests, weigh.t === "weigh" && weigh.heavy[1]]).toEqual([1, 0]);
  });
  test("what stands at the other end is carried as ever, and so is that end once a throw more has taken it up again", () => {
    const f = held([...two, ["aunt", 0, LOTS], ["keeper", -1, LOTS, 0]], "nosaw"), g = act(act({ ...held(two, "nosaw", "wax"), hand: ["c3"], cards: hand(two, "nosaw", "wax", "geton").cards }, "lift:1=0"), "play:c3");
    expect(events(act(f, "lift:1=0"), "end").find((e) => e.t === "weigh")).toMatchObject({ rests: 1 });
    expect([g.h, g.tips]).toEqual([[7, 7], 1]);
    expect(events(g, "end").find((e) => e.t === "weigh")).not.toHaveProperty("rests");
  });
  test("by the cage her end goes no lower than the cage, and his goes to the floor", () => {
    const f = { ...held(two, "nosaw"), cage: { lit: 0, n: 0, out: 0 } };
    expect(legal(f).filter((k) => k.endsWith("=0"))).toEqual(["lift:0=0"]);
  });
  test("with no throw left it is grey", () => expect(whyNot({ ...hand(two, "nosaw"), tips: 0 }, "c1")).toBe("No throw is left this turn."));
});

describe("That'll Do", () => {
  const one = (id: string, key: string, h: number): number => lost(held([[id, 4, 200]], key), `lift:1=${7 - h}`)[id]!, bare = (id: string, h: number): number => lost(hand([[id, 4, 200]]), `lift:1=${7 - h}`)[id]!;
  test("whoever slides at the very slope at which he lets go wants it half as much, and one rung deeper it does nothing for him", () => {
    for (const id of ["sitter", "widow"]) ((grip) => expect([one(id, "thatlldo", grip) - bare(id, grip), one(id, "thatlldo", grip + 1) - bare(id, grip + 1)], id).toEqual([100, 0]))(KINDS[id]!.grip);
  });
  test("for whoever a key made let go that slope is 1", () => {
    const f = held([["widow", 4, 200]], "thatlldo", "near");
    expect([lost(f, "lift:1=6")["widow"], lost(f, "lift:1=4")["widow"]]).toEqual([100 + 5, 15]);
  });
  test("tuned, whoever he hits is halved with him, once in a throw", () => {
    const two: readonly One[] = [["sitter", 4, 200], ["night", 6, 200]], plain = lost(held(two, "thatlldo"), "lift:1=5"), plus = lost(held(two, "thatlldo+"), "lift:1=5"), without = lost(hand(two), "lift:1=5");
    expect([plain["sitter"]! - without["sitter"]!, plain["night"]! - without["night"]!]).toEqual([100, 0]);
    expect([plus["sitter"]! - without["sitter"]!, plus["night"]! - without["night"]!]).toEqual([100, 100]);
  });
  test("nobody goes home by the halving alone, and a push is no throw", () => {
    const f = held([["sitter", 4, 3]], "thatlldo"), shoved = act({ ...held([["sitter", 1, 200]], "thatlldo", "brace"), hand: ["c3"], cards: hand([], "thatlldo", "brace", "shove").cards }, "play:c3@w1");
    expect(events(f, "lift:1=5").find((e) => e.t === "slide")).toMatchObject({ halved: { w1: 1 } });
    expect(wants(shoved)["sitter"]).toBe(200 - 12);
  });
  test("the second throw of a turn halves him again", () => {
    const f = { ...held([["sitter", 4, 200]], "thatlldo", "brace"), hand: ["c3"], cards: hand([], "thatlldo", "brace", "geton").cards };
    const g = act(act(act(f, "lift:1=5"), "play:c3"), "lift:1=5");
    expect(people(g)[0]!.want).toBeLessThan(200 / 4 + 1);
  });
});

describe("If He Goes, I Go", () => {
  /** The man with his lunch goes home at her end, for a song that takes 10 off everybody. */
  const who: readonly One[] = [["sitter", 6, 4], ["widow", 7, 90], ["night", 5, 90], ["aunt", 2, 90], ["boy", MID, 90]];
  const gone = (...keys: readonly string[]): Fight => ((f) => act({ ...f, waits: [{ id: "keeper", want: 100, side: 1 }, { id: "aunt", want: 100, side: 0 }] } as Fight, `play:c${keys.length + 1}`))(keys.reduce((f, _, i) => act(f, `play:c${i + 1}`), hand(who, ...keys, "hum")));
  test("everybody at the end he goes home at wants it a third less, tuned half, and nobody else, neither at the other end nor on the middle seat", () => {
    expect(wants(gone("ifhegoes"))).toEqual({ widow: 54, night: 54, aunt: 80, boy: 80 });
    expect(wants(gone("ifhegoes+"))).toEqual({ widow: 40, night: 40, aunt: 80, boy: 80 });
    expect(wants(gone())).toEqual({ widow: 80, night: 80, aunt: 80, boy: 80 });
  });
  test("so does who waits behind the door at that end, and two of them add up", () => {
    expect(gone("ifhegoes").waits.map((w) => w.want)).toEqual([67, 100]);
    expect(gone("ifhegoes", "ifhegoes+").waits.map((w) => w.want)).toEqual([34, 100]);
  });
  test("nobody goes home by it alone, and what stands on the floor at that end is there as well", () => {
    const f = held([["sitter", 7, 3], ["widow", 6, 1], ["night", -1, 60, 1], ["keeper", -1, 60, 0]], "ifhegoes+"), then = act(f, "lift:1=5");
    expect(wants(then)["widow"]).toBe(1);
    expect(wants(then)["night"]).toBeLessThan(31);
    expect(wants(then)["keeper"]).toBe(60);
  });
  test("a fight that was saved before these keys goes on where it stood", () => {
    const f = held([["sitter", 1, 90]], "brace"), { racket: _r, third: _t, half: _h, heavy: _v, ...stay } = f.stay, { floor: _f, halves: _s, ...just } = f.just;
    expect(upToDate({ ...f, stay, just } as unknown as Fight)).toEqual(f);
    expect(heldBy(f, 0)).toBeGreaterThan(0);
  });
});
