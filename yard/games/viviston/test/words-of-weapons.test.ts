// Decided 2026-12-26: the weapons of each people have a word in common. Iron holds on, ceramic comes back, the Court gives orders.

import { describe, expect, test } from "vitest";
import { board, end, press } from "./board.ts";

const idle = { kind: "post", hull: 200, pull: 99, acts: [] };
const grips = (s: ReturnType<typeof board>): readonly number[] => s.arms.map((a) => a.grip);

describe("Holds on", () => {
  test("beside another hand on the same ship it doesn't tire and a new hand comes in its place; alone it tires and keeps it", () => {
    const s = board({ hand: ["pileUp", "palm", "pileUp"], foes: [idle, idle], on: { a0: "f1", a1: "f1", a2: "f2" } }), was = grips(s), now = grips(end(s));
    expect([now[0], now[1], now[2]]).toEqual([was[0]!, was[1]! - 1, was[2]! - 1]);
    const next = (on: Record<string, string>): number => end(board({ hand: ["pileUp", "palm", "palm", "palm", "palm"], deck: Array.from({ length: 9 }, () => "palm"), foes: [idle], on })).arms.length;
    expect([next({ a0: "f1", a1: "f1" }), next({ a0: "f1" })]).toEqual([6, 5]);
  });
  test("when its ship breaks it is there again next turn, beside as many new hands; a Palm that was on it is spent", () => {
    const deck = Array.from({ length: 12 }, () => "palm"), s = board({ hand: ["palm", "pileUp", "palm", "palm", "palm"], deck, foes: [{ ...idle, hull: 4 }, idle], on: { a0: "f1", a1: "f1", a2: "f1" } }), then = end(s), there = (id: string) => then.arms.find((a) => a.id === id);
    expect(then.foes.map((f) => f.id)).toEqual(["f2"]);
    // One of the three has the wreck in it, and keeps its place.
    expect([there("a1")?.on, there("a1")?.acted, there("a2"), then.arms.length]).toEqual([null, false, undefined, 6]);
  });
  // Two of them on a container grew for as long as one waited, and a fight never ended (2026-12-26).
  test("on a container beside another hand it tires like any hand", () => {
    const s = board({ hand: ["pileUp", "palm"], foes: [idle], things: [{ kind: "crate", n: 7, in: "a0" }] }), id = s.things[0]!.id, both = { ...s, arms: s.arms.map((a) => ({ ...a, on: id })) };
    expect(end(both).arms.find((a) => a.id === "a0")?.grip).toBe(both.arms[0]!.grip - 1);
  });
});

describe("Comes back", () => {
  test("it lets go of its ship as the turn ends and is there again beside as many new hands, one weaker, until it has no grip", () => {
    const hand = ["tinOpener", "palm", "palm", "palm", "palm"], deck = Array.from({ length: 20 }, () => "palm");
    let s = board({ hand: ["looseOne", ...hand.slice(1)], deck, foes: [idle], on: { a0: "f1" } });
    const full = s.arms[0]!.grip;
    for (let left = full - 1; left > 0; left--) {
      s = end(s);
      const a = s.arms.find((b) => b.id === "a0");
      expect([a?.on, a?.grip, a?.acted, s.arms.length]).toEqual([null, left, false, 6]);
    }
    s = end(s);
    expect([s.arms.some((b) => b.id === "a0"), s.arms.length]).toEqual([false, 5]);
  });
  test("what it holds that is no ship it keeps", () => {
    const s = end(board({ hand: ["tinOpener", "palm"], foes: [idle], things: [{ kind: "wreck", n: 6, in: "a0" }] }));
    expect(s.arms.find((a) => a.id === "a0")?.on).toBe(s.things[0]?.id);
  });
});

describe("Gives orders", () => {
  test("put on a hand that has acted, that hand gets 3 stronger and can act again, each once a turn, and two of them end", () => {
    const start = board({ hand: ["kettleLid", "palm", "oneWithButtons", "kettleLid"], foes: [idle, idle] }), acted = press(start, "grab:a1:f1");
    expect(() => press(acted, "move:a1:f2")).toThrow();
    const ordered = press(acted, "grab:a0:a1");
    expect([ordered.arms[1]?.acted, ordered.arms[1]?.grip]).toEqual([false, acted.arms[1]!.grip + 3]);
    // The order was its act, and nobody can be sent twice.
    const again = press(press(ordered, "grab:a2:a0"), "move:a1:f2");
    expect(again.arms.find((a) => a.id === "a0")?.acted).toBe(false);
    expect(() => press(press(again, "grab:a3:a1"), "move:a1:f1")).toThrow();
  });
});
