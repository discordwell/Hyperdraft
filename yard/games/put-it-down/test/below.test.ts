// Whoever is on the floor: he does now what he would do as the turn ends, he stays there and carries, or he gets on again at the other end. And the end that is taken up for nothing.

import { describe, expect, test } from "vitest";
import { type Body, type Ev, type Fight, MID, PLACES, START, type Shown, breaksOf, isLevel, people, turnOver, wantIn } from "../fight/beam.ts";
import { KEPT } from "../fight/cards.ts";
import { door, upToDate, whyNot } from "../fight/door.ts";
import { KINDS } from "../fight/foes.ts";
import { type One, act, landing, wants } from "./landing.ts";

const who = (f: Fight, id: string): Body | undefined => people(f).find((w) => w.id === id);
const place = (f: Fight, id: string): number | undefined => who(f, id)?.place;
/** These people, all of these keys in the hand, and black keys enough. */
const hand = (them: readonly One[], ...keys: readonly string[]): Fight => ({ ...landing([7, 7], them, keys), hand: keys.map((_, i) => `c${i + 1}`), breath: [9, 9] });
const aims = (f: Fight, uid: string): readonly string[] => door.legal(f).filter((a) => a.key.startsWith(`play:${uid}`)).map((a) => a.key.slice(5 + uid.length));
const told = (f: Fight, key: string): readonly Ev[] => door.step(f, door.read(f, key)!).events.flatMap((e) => ((ev) => (ev === null ? [] : [ev]))((e as unknown as Shown).ev));
type Weigh = Extract<Ev, { readonly t: "weigh" }>;
/** What is weighed as the turn ends. */
const weighed = (f: Fight): Weigh => told(f, "end").find((e): e is Weigh => e.t === "weigh")!;
const broke = (f: Fight): number => ((s) => breaksOf(f, s[0]) + breaksOf(f, s[1]))(weighed(f).short);

describe("After You", () => {
  test("one of them does what his sign says, and does nothing more as the turn ends", () => {
    const walks = hand([["night", 0, 90]], "afteryou"), after = act(walks, "play:c1@w1");
    expect([place(walks, "night"), place(after, "night"), who(after, "night")!.plan, place(act(after, "end"), "night")]).toEqual([0, 3, null, 3]);
  });
  test("the aunt puts her crate on now, and none as the turn ends", () => {
    const crates = (f: Fight): number => f.who.length - people(f).length, f = act(hand([["aunt", 6, 90]], "afteryou"), "play:c1@w1");
    expect([crates(f), crates(act(f, "end"))]).toEqual([1, 1]);
  });
  test("whoever fell gets on again at once while it is level, and the turn's throw is spent all the same", () => {
    const fell = act(hand([["sitter", 7, 200], ["widow", 1, 200]], "afteryou", "geton"), "lift:1=5");
    // It slopes: he can't.
    expect([place(fell, "sitter"), aims(fell, "c1").includes("@w1")]).toEqual([-1, false]);
    const level = act(hand([["sitter", -1, 200]], "afteryou"), "play:c1@w1");
    expect([place(level, "sitter"), level.tips]).toEqual([PLACES - 1, 1]);
  });
  test("it goes to nobody for whom nothing would happen, and says why where that is all of them", () => {
    expect(aims(hand([["sailor", 1, 90], ["night", 2, 90]], "afteryou"), "c1")).toEqual(["@w2"]);
    expect(whyNot(hand([["sailor", 1, 90]], "afteryou"), "c1")).toBe("Nobody would do anything.");
    expect(whyNot({ ...hand([["sitter", -1, 90]], "afteryou"), h: [7, 5] }, "c1")).toBe("Nobody gets on while it slopes, and nobody else has anything to do.");
  });
  test("what the boy jumps now weighs nothing as the turn ends", () => {
    const f = hand([["boy", 1, 300]], "afteryou");
    f.who[0]!.plan = { do: "jump" };
    expect(weighed(f).heavy[0] - weighed(act(f, "play:c1@w1")).heavy[0]).toBe(2);
  });
  test("tuned it goes to any number of them, in one play, and to each of them alone", () => {
    const f = hand([["night", 1, 90], ["sitter", 7, 90], ["aunt", 6, 90]], "afteryou+");
    expect([...aims(f, "c1")].sort()).toEqual(["@w1", "@w1+w2", "@w1+w2+w3", "@w1+w3", "@w2", "@w2+w3", "@w3"]);
    const all = act(f, "play:c1@w1+w2+w3");
    expect([people(all).every((w) => w.plan === null), place(all, "night")! > 1, who(all, "sitter")!.weight]).toEqual([true, true, KINDS["sitter"]!.weight + 1]);
    expect(act(f, "play:c1@w1+w3").who.find((w) => w.id === "sitter")!.plan).not.toBe(null);
  });
});

describe("Make Yourself Useful", () => {
  test("whoever is on the floor carries as much as he weighs as the turn ends, and is on the floor after it", () => {
    const fell = act(hand([["sitter", 7, 400], ["night", 1, 400]], "useful"), "lift:1=4"), with_ = act(fell, "play:c1");
    expect(place(fell, "sitter")).toBe(-1);
    const [without, there] = [weighed(fell), weighed(with_)], w = KINDS["sitter"]!.weight;
    // He is not on it, and he carries.
    expect([without.heavy[1] - there.heavy[1], there.held[1] - without.held[1]]).toEqual([w, w]);
    expect([place(act(with_, "end"), "sitter"), place(act(fell, "end"), "sitter")! >= 0]).toEqual([-1, true]);
    expect(broke(with_)).toBeLessThan(broke(fell));
  });
  test("he gets on as the turn after it ends", () => expect(place(act(act(act(act(hand([["sitter", 7, 400]], "useful"), "lift:1=5"), "play:c1"), "end"), "end"), "sitter")).toBe(PLACES - 1));
  test("tuned he wants it 30 less for it, and whoever goes home by it has carried all the same", () => {
    const f = act(act(hand([["sitter", -1, 30], ["night", 1, 400]], "useful+"), "play:c1"), "end");
    expect(wants(f)).toEqual({ night: 400 });
    const two = act(hand([["sitter", -1, 90], ["night", 1, 400]], "useful+"), "play:c1");
    expect([wants(act(two, "end"))["sitter"], weighed(two).held[1] - weighed(hand([["sitter", -1, 90], ["night", 1, 400]], "useful+")).held[1]]).toEqual([60, KINDS["sitter"]!.weight]);
  });
  test("crates carry nothing, nor does whoever hangs from an end", () => {
    const hung = act(hand([["keeper", 7, 200], ["sitter", 1, 200]], "useful"), "end"), f = { ...hung, hand: ["c1"], gone: [], breath: [9, 9] } as Fight;
    expect([who(f, "keeper")!.hung, weighed(act(f, "play:c1")).held]).toEqual([true, weighed(f).held]);
    expect(who(act(act(f, "play:c1"), "end"), "keeper")!.hung).toBe(true);
  });
  test("a second one that would change nothing can't be played, and the stronger one holds", () => {
    const f = act(hand([["sitter", -1, 90]], "useful", "useful", "useful+", "useful"), "play:c1"), plus = act(f, "play:c3");
    expect([whyNot(f, "c2"), whyNot(f, "c3"), whyNot(plus, "c4"), wants(act(plus, "end"))["sitter"]]).toEqual(["It holds already.", null, "It holds already.", 60]);
  });
  test("it holds for one turn", () => expect(act(act(hand([["sitter", -1, 90]], "useful"), "play:c1"), "end").just.useful).toBe(0));
});

describe("Other Side, Please", () => {
  test("whoever falls gets on again at the other end, as the turn ends", () => {
    const f = act(act(hand([["sitter", 7, 400], ["widow", 1, 400]], "otherside"), "play:c1"), "lift:1=5");
    expect([place(f, "sitter"), who(f, "sitter")!.plan, place(act(f, "end"), "sitter")]).toEqual([-1, { do: "on", end: 0 }, 0]);
  });
  test("whoever lies there already when it is played walks round too, the boy and the caretaker with him", () => {
    for (const id of ["sitter", "boy", "keeper"]) {
      const fell = act(hand([[id, 7, 400], ["night", 1, 400]], "otherside", "near"), "play:c2"), down = act(fell, "lift:1=3"), f = act(id === "boy" ? act({ ...down, tips: 1 }, "lift:1=2") : down, "play:c1");
      expect([id, place(f, id), who(f, id)!.plan]).toEqual([id, -1, { do: "on", end: 0 }]);
      expect([id, place(act(f, "end"), id)]).toEqual([id, 0]);
    }
  });
  test("tuned he is on it as soon as it is level: by a key, and as the next turn begins", () => {
    const f = act(act(hand([["sitter", 7, 400], ["widow", 1, 400]], "otherside+", "second"), "play:c1"), "lift:1=5");
    expect(place(f, "sitter")).toBe(-1);
    const level = act(f, "play:c2");
    expect([isLevel(level), place(level, "sitter"), who(level, "sitter")!.plan]).toEqual([true, 0, null]);
    // What he weighs is on the end he is carried round to only after it was weighed.
    const plain = act(act(hand([["sitter", 7, 400], ["widow", 1, 400]], "otherside"), "play:c1"), "lift:1=5"), after = act(f, "end");
    expect([place(after, "sitter"), after.turn, weighed(plain).heavy]).toEqual([0, f.turn + 1, weighed(f).heavy]);
  });
  test("a second one can't be played while the first one holds, but a tuned one can", () => {
    const f = act(hand([["sitter", 1, 90]], "otherside", "otherside", "otherside+", "otherside+"), "play:c1");
    expect([whyNot(f, "c2"), whyNot(f, "c3"), whyNot(act(f, "play:c3"), "c4")]).toEqual(["It holds already.", null, "It holds already."]);
  });
});

test("Heave is played at an end that it does not hold already, and by the cage at his alone", () => {
  const f = hand([["sitter", 1, 90]], "heave", "heave", "heave"), his = act(f, "play:c1@e0");
  expect([aims(f, "c1"), aims(his, "c2"), whyNot(act(his, "play:c2@e1"), "c3")]).toEqual([["@e0", "@e1"], ["@e1"], "It holds already."]);
  const cage = { ...f, cage: { lit: 0, n: 0, out: 0 } } as Fight;
  expect([aims(cage, "c1"), wantIn(cage) > 0]).toEqual([["@e0"], true]);
  const deep = { ...his, h: [1, START] } as Fight, then = structuredClone(deep);
  turnOver(then, null);
  expect(weighed(deep).up).toEqual([0, 0]);
});

describe("keys that are no more", () => {
  test("are in no offer and in nobody's book, and are played as ever", () => {
    for (const id of ["andup", "overto", "hoist", "drop"]) expect(KEPT).not.toContain(id);
    const f = act(hand([["sitter", 7, 400], ["widow", 1, 400]], "andup", "overto", "hoist"), "lift:1=5");
    expect([place(act(f, "play:c1"), "sitter"), place(act(f, "play:c2"), "widow"), weighed(act(f, "play:c3")).up]).toEqual([PLACES - 1, PLACES - 2, [0, 0]]);
  });
  test("a fight that was saved before the new ones were there goes on", () => {
    const f = hand([["sitter", 7, 90]], "heave"), { across: _, ...stay } = f.stay, { useful: _u, sweat: _s, ...just } = f.just, old = upToDate({ ...f, stay, just } as unknown as Fight);
    expect([old.stay.across, old.just.useful, act(act(old, "lift:1=5"), "end").turn]).toEqual([0, 0, f.turn + 1]);
  });
});
