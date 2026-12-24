// The traps that were found in the cards of this file before they were built (asked for so, 2026-12-24).

import { describe, expect, test } from "vitest";
import type { Act, State } from "../fight/types.ts";
import { board, end, night, press } from "./board.ts";

const shot = (rib: number, n: number, blunt = true): Act => ({ t: "shot", rib, n, blunt });
const wounds = (s: State): number[] => s.wounds.map((w) => w.n);

describe("Gullet", () => {
  const before = (way: string, foes: NonNullable<Parameters<typeof board>[0]["foes"]>, crates = 0): State => press(board({ hand: [`gullet${way}:60`], foes, crates, blood: 900, on: { a0: "f1" } }), "put:f1:2");
  test("the first ship of a fight takes two turns, also with Appetite, and the next one with it only one", () => {
    for (const way of ["", "+own"]) {
      const one = end(before(way, [{ pull: 5, hull: 900 }, { pull: 5, hull: 900 }]));
      expect(one.foes.length, `${way} after one turn`).toBe(2);
      const two = end(one); expect(two.foes.map((f) => f.id)).toEqual(["f2"]);
      const again = night(press(two, "grab:a0:f2", "put:f2:3")); expect(again.foes.length, `${way} the second`).toBe(way === "+own" ? 0 : 1);
    }
  });
  test("before another bay it begins anew, and what the ship had taken comes back", () => {
    const one = end(before("", [{ pull: 5, hull: 900 }, { hull: 900 }], 1)); expect(end(press(one, "put:f1:3")).foes.length).toBe(2);
    const had = { ...one, foes: one.foes.map((f, i) => (i === 0 ? { ...f, has: [{ ...one.things[0]!, id: "c900", home: null, left: null }] } : f)) };
    expect(end(had).things.map((x) => x.id)).toContain("c900");
  });
});

describe("Swung Round", () => {
  /** A ship at the tail with these hands on it, that has stayed caught a turn and so can be thrown. */
  const tow = (hand: readonly string[], hulls: readonly [number, number], bay = 4): State =>
    end(press(board({ hand, foes: [{ pull: 5, hull: hulls[0] }, { hull: hulls[1] }], blood: 900, on: Object.fromEntries(hand.map((_, i) => [`a${i}`, "f1"])) }), `put:f1:${bay}`));
  const on = (s: State): (string | null)[] => s.arms.slice(0, 3).map((a) => a.on);
  test("a ship thrown from the tow keeps every hand, and each of them can throw it once a turn", () => {
    let s = tow(["inTow+own:9", "palm:9", "palm:9"], [900, 900]); const { hull } = s.foes[1]!;
    for (const _ of [0, 1, 2]) { const at = s.foes[0]!.hull; s = press({ ...s, foes: s.foes.map((f, i) => (i === 0 ? { ...f, hull: 20 + at } : { ...f, hull: 10 })) }, "throw:f1:f2"); s = { ...s, foes: s.foes.length === 1 ? [...s.foes, { ...s.foes[0]!, id: "f2", hull: 10, rib: null, tame: false }] : s.foes }; }
    expect(hull).toBeGreaterThan(0); expect(on(s)).toEqual(["f1", "f1", "f1"]); expect(() => press(s, "throw:f1:f2")).toThrow();
  });
  test("it lets go as ever before another bay, and without the grown card", () => {
    for (const [hand, bay] of [["inTow+own:9", 2], ["inTow:9", 4]] as const) expect(on(press(tow([hand, "palm:9", "palm:9"], [900, 10], bay), "throw:f1:f2"))).toEqual([null, null, null]);
  });
  test("a ship that breaks as it is thrown leaves its wreck in the strongest hand", () => {
    const s = press(tow(["inTow+own:9", "palm:30", "palm:9"], [60, 900]), "throw:f1:f2");
    expect([s.foes.map((f) => f.id), s.arms.slice(0, 3).map((a) => s.things.find((x) => x.id === a.on)?.kind ?? null)]).toEqual([["f2"], [null, "wreck", null]]);
  });
});

describe("Thin Skin", () => {
  const under = (hand: readonly string[], acts: readonly Act[], more: Partial<Parameters<typeof board>[0]> = {}): State =>
    board({ hand, foes: [{ acts }], things: hand.map((_, i) => ({ kind: "crate", n: 7, rib: 4 - i, in: `a${i}` })), blood: 50, ...more });
  test("two of them halve a blow once, and only one of them does what it has grown", () => {
    const s = night(under(["softSpot+metal", "softSpot+metal"], [shot(2, 13)]));
    expect([s.blood, wounds(s), s.foes[0]?.bleeds]).toEqual([50, [0, 0, 7, 0, 0], 7]);
  });
  test("a turn's blows are halved whichever of them breaks what it holds", () => {
    const by = (acts: readonly Act[]) => { const s = night(under(["softSpot"], acts)); return [s.blood, wounds(s)]; };
    expect(by([shot(4, 9), shot(1, 9)])).toEqual([50, [0, 5, 0, 0, 1]]);
    expect(by([shot(1, 9), shot(4, 9)])).toEqual([50, [0, 5, 0, 0, 1]]);
  });
  test("a wound that is there already grows by it", () => {
    expect(wounds(night(under(["softSpot"], [shot(2, 13)], { wounds: { 2: 4 }, blood: 50 })))).toEqual([0, 0, 11, 0, 0]);
  });
  test("Wide Awake brings one hand a turn, however many blows land", () => {
    const drawn = (n: number): number => { const s = end(under(["softSpot+own"], [0, 1, 2, 3].slice(0, n).map((rib) => shot(rib, 4)), { deck: Array.from({ length: 12 }, () => "palm") })); return s.arms.length; };
    expect([drawn(1) - drawn(0), drawn(4) - drawn(0)]).toEqual([1, 1]);
  });
  test("what the last fall of Sentence opens bleeds before the ship breaks, and can kill", () => {
    const last = (blood: number): { readonly before: State; readonly after: State } => {
      let s = board({ hand: ["softSpot:20"], foes: ["sentence"], things: [{ kind: "crate", n: 999, rib: 0, in: "a0" }], blood: 900 });
      while (s.turn < 8) s = end({ ...s, wounds: s.wounds.map((w) => ({ ...w, n: 0 })) });
      const before = { ...s, blood, wounds: s.wounds.map((w) => ({ ...w, n: 0 })) };
      return { before, after: night(before) };
    };
    const { before, after } = last(900), falls = before.foes[0]!.acts.filter((a) => a.t === "shot" && a.rib !== 0).map((a) => Math.ceil((a.n ?? 0) / 2)).reduce((p, q) => p + q, 0);
    expect(falls).toBeGreaterThan(20);
    expect([after.over, before.blood - after.blood]).toEqual(["won", falls]);
    expect(last(falls).after.over).toBe("lost");
  });
});
