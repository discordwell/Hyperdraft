// A hand that holds something goes over to something else, as its one act of the turn: when it may, when not, and what
// comes of it. What the page says of it is in drag.test.ts and stage.test.ts.

import { describe, expect, it } from "vitest";
import { heldBy, keys } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { type Board, K, allowed, ask, board, end, events, press } from "./board.ts";

const hand = (s: State, id: string) => s.arms.find((a) => a.id === id);
const shot = { t: "shot", rib: 2, n: 6 } as const;
/** Two ships, one of them in the hand, a wound, a container that drifts, a wreck, and a hand that holds something. */
const FULL: Board = { hand: ["palm:4", "palm:3"], foes: [{ hull: 30, pull: 3, acts: [shot] }, { hull: 30, pull: 9 }], things: [{ kind: "crate" }, { kind: "wreck", n: 5 }], wounds: { 1: 8 }, on: { a1: "f2" }, crates: 5, turn: 2 };
const crate = (s: State): string => s.things.find((x) => x.kind === "crate" && x.home === null)?.id ?? "", wreck = (s: State): string => s.things.find((x) => x.kind === "wreck")?.id ?? "";
const moves = (s: State, a = "a0"): string[] => keys(K, s).filter((k) => k.startsWith(`move:${a}:`)).map((k) => k.split(":")[2] as string).sort();
const holding = (on: string, o: Partial<Board> = {}): State => board({ ...FULL, ...o, on: { ...FULL.on, ...(o.on ?? {}), a0: on } });

describe("a full hand goes over to something else", () => {
  it("lets go of the one and has the other, and has had its act", () => {
    const s = holding("f1"), after = press(s, "move:a0:f2");
    expect([ask(s).caught(s.foes[0]!), ask(after).caught(after.foes[0]!)]).toEqual([true, false]);
    expect([hand(after, "a0")?.on, hand(after, "a0")?.acted, hand(after, "a0")?.limp, hand(after, "a0")?.grip]).toEqual(["f2", true, false, 4]);
    // It squeezes there this turn, it stays there, and the ship it let go of fires.
    const next = end(after);
    expect([next.foes[0]?.hull, next.foes[1]?.hull, next.wounds[2]?.n, hand(next, "a0")?.on]).toEqual([30, 30 - 7, 6, "f2"]);
  });
  it("goes from anything she can hold to anything else", () => {
    const at = board(FULL), all = ["a1", "c0", "c1", "c2", "c3", "c4", crate(at), "f1", "f2", wreck(at), "w1"].sort();
    for (const on of ["f1", "w1", wreck(at), "a1", crate(at)]) {
      const s = holding(on), flies = on === wreck(at) || on === crate(at);
      // A thing can be thrown at a ship: brought there it is.
      expect(moves(s), on).toEqual(all.filter((x) => x !== on && !(flies && x[0] === "f")));
      for (const to of moves(s)) { const a = hand(press(s, `move:a0:${to}`), "a0"); expect([a && heldBy(a), a?.acted, a?.limp], `${on} to ${to}`).toEqual([[to], true, false]); }
    }
  });
  it("throws a thing where it can throw it, and goes over where it cannot; from a ship that can be thrown it can do either", () => {
    const s = board({ ...FULL, on: { a1: "f2" }, things: [{ kind: "crate", in: "a0" }] });
    expect([allowed(s, `throw:${crate(s)}:f1`), allowed(s, "move:a0:f1"), allowed(s, "move:a0:w1")]).toEqual([true, false, true]);
    // A ship caught this turn cannot fly yet, so the hand can leave it for the other.
    const fresh = holding("f1", { on: {} });
    expect([allowed(fresh, "throw:f1:f2"), allowed(fresh, "move:a0:f2")]).toEqual([false, true]);
    const tame = end(holding("f1", { deck: ["palm", "palm"] }));
    expect([allowed(tame, "throw:f1:f2"), allowed(tame, "move:a0:f2")]).toEqual([true, true]);
    // The ship it leaves is loose, and stays where it is (reported 2026-12-24).
    const after = press(tame, "move:a0:f2"); expect([hand(after, "a0")?.on, after.foes.map((f) => f.hull), ask(after).caught(after.foes[0]!)]).toEqual(["f2", tame.foes.map((f) => f.hull), false]);
  });
  it("acts once a turn", () => {
    const after = press(holding("f1"), "move:a0:w1");
    expect([moves(after), allowed(after, "drop:a0")]).toEqual([[], true]);
    expect(moves(press(board(FULL), "grab:a0:f1"))).toEqual([]);
    expect(moves(end(after))).toContain("f1");
  });
});

describe("whoever listens hears a hand let go and another take hold", () => {
  it("in what was done this turn, in that order", () => {
    const after = press(holding("f1"), "move:a0:w1");
    expect(after.did.map((d) => [d.verb, d.hand, d.on])).toEqual([["drop", "a0", "f1"], ["grab", "a0", "w1"]]);
    expect(events(holding("f1"), "move:a0:w1").map((e) => (e as { t: string }).t)).toEqual(["letgo", "grab"]);
  });
  it("a part that speaks of letting go", () => {
    const s = board({ hand: ["whip", "palm"], foes: [{ hull: 30, pull: 9 }], wounds: { 1: 8 }, on: { a0: "w1" }, crates: 1 }), after = press(s, "move:a0:c0");
    expect(after.foes[0]!.hull).toBe(press(s, "drop:a0").foes[0]!.hull);
    expect(after.foes[0]!.hull).toBeLessThan(30);
  });
  it("a hand that holds this one loses hold of it", () => {
    const after = press(holding("f1", { on: { a1: "a0" } }), "move:a0:w1");
    expect([hand(after, "a1")?.on, hand(after, "a1")?.limp]).toEqual([null, true]);
  });
});

describe("it is forbidden wherever letting go or taking hold is", () => {
  const no = (o: Partial<Board>, to: string): boolean => allowed(board({ ...FULL, ...o }), `move:a0:${to}`);
  it("a hand that never lets go, or that a ship has fast", () => {
    expect(no({ hand: ["coldHands", "palm"], on: { a0: "f1" } }, "w1")).toBe(false);
    expect(no({ places: ["davit", "plain", "plain"], on: { a0: "f1" } }, "w1")).toBe(false);
    const s = holding("f1");
    expect(allowed({ ...s, arms: s.arms.map((a) => (a.id === "a0" ? { ...a, stuck: "f2" } : a)) }, "move:a0:w1")).toBe(false);
  });
  it("a hand that can hold nothing else, and one to itself or to what it has", () => {
    expect(["a0", "f1", "f9", "r3", "x"].map((to) => allowed(holding("f1"), `move:a0:${to}`))).toEqual([false, false, false, false, false]);
    // Each container stands in a cubicle of its own, open to the side: every one is in reach.
    expect([allowed(holding("f1", { crates: 6 }), "move:a0:c0"), allowed(holding("f1", { crates: 6 }), "move:a0:c5")]).toEqual([true, true]);
  });
  it("a ship out of reach, whoever keeps it so", () => {
    expect(no({ foes: ["blockship", {}], on: { a0: "w1" } }, "f2")).toBe(false);
    expect(no({ foes: ["weDontDoThatHere"], on: { a0: "w1" } }, "f1")).toBe(false);
    expect(no({ foes: ["weDontDoThatHere"], on: { a0: "w1" }, turn: 3 }, "f1")).toBe(true);
  });
  // The hand would have let go and stood there with nothing.
  it("a ship that is in reach only for as long as this hand holds on", () => {
    const big = { kind: "wrecker", acts: [], pull: 4 }, small = { kind: "tagalong", acts: [] }, s = board({ hand: ["palm:4", "palm:4"], foes: [big, small], on: { a0: "f1" }, turn: 3 });
    expect([allowed(s, "grab:a1:f2"), allowed(s, "move:a0:f2")]).toEqual([true, false]);
    const two = board({ hand: ["palm:4", "palm:4"], foes: [big, small], on: { a0: "f1", a1: "f1" }, turn: 3 });
    expect([allowed(two, "move:a0:f2"), hand(press(two, "move:a0:f2"), "a0")?.on]).toEqual([true, "f2"]);
  });
  it("the Duellist lets one hand near it a turn, and it is that one", () => {
    const s = board({ hand: ["palm:4", "palm:4", "palm:4"], foes: ["duellist"], wounds: { 1: 8 }, on: { a0: "w1", a1: "w1" }, turn: 2 }), after = press(s, "move:a0:f1");
    expect([hand(after, "a0")?.on, allowed(after, "move:a1:f1"), allowed(after, "grab:a2:f1")]).toEqual(["f1", false, false]);
  });
  it("is put off like any first act of the turn, and done as the next begins", () => {
    const s = board({ hand: ["palm:4", "palm:4"], deck: ["palm", "palm"], foes: ["usualChannels"], wounds: { 1: 8 }, crates: 1, on: { a0: "w1" }, turn: 2 }), after = press(s, "move:a0:c0");
    expect([hand(after, "a0")?.on, hand(after, "a0")?.waits]).toEqual(["w1", "move:a0:c0"]);
    expect([hand(end(after), "a0")?.on, end(after).wounds[1]?.n]).toEqual(["c0", 4]);
  });
});
