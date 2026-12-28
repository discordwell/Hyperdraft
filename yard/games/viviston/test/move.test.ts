// A hand that holds something goes over to something else, as its one act of the turn: when it may, when not, and what
// comes of it. What the page says of it is in drag.test.ts and stage.test.ts.

import { describe, expect, it } from "vitest";
import type { State } from "../fight/types.ts";
import { type Board, allowed, ask, board, end, press } from "./board.ts";

const hand = (s: State, id: string) => s.arms.find((a) => a.id === id);
const shot = { t: "shot", rib: 2, n: 6 } as const;
/** Two ships, one of them in the hand, a wound, a container that drifts, a wreck, and a hand that holds something. */
const FULL: Board = { hand: ["palm:4", "palm:3"], foes: [{ hull: 30, pull: 3, acts: [shot] }, { hull: 30, pull: 9 }], things: [{ kind: "crate" }, { kind: "wreck", n: 5 }], wounds: { 1: 8 }, on: { a1: "f2" }, crates: 5, turn: 2 };
const crate = (s: State): string => s.things.find((x) => x.kind === "crate" && x.home === null)?.id ?? "";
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
  // The lead, 2026-12-26: whatever a hand holds, it may leave it for something else, a ship too, at the price of leaving a ship. A newcomer wanted a hand on another ship, and five times it threw.
  it("can throw what it holds at a ship and can leave it for that ship: a container, a wreck, a missile, and a ship that can be thrown", () => {
    for (const kind of ["crate", "wreck", "shell"] as const) {
      const s = board({ ...FULL, on: { a1: "f2" }, things: [{ kind, n: 5, in: "a0" }] }), id = hand(s, "a0")!.on!; expect([`throw:${id}:f1`, "move:a0:f1", "move:a0:w1"].map((key) => allowed(s, key)), kind).toEqual([true, true, true]);
      const after = press(s, "move:a0:f1"), left = after.things.find((x) => x.id === id); expect([hand(after, "a0")?.on, hand(after, "a0")?.acted, left?.home, (left?.left ?? -1) >= 0], `${kind}: it holds the ship, has had its act, and the thing drifts`).toEqual(["f1", true, null, true]);
    }
    // A ship caught this turn cannot fly yet, so the hand can leave it for the other.
    const fresh = holding("f1", { on: {} });
    expect([allowed(fresh, "throw:f1:f2"), allowed(fresh, "move:a0:f2")]).toEqual([false, true]);
    const tame = end(holding("f1", { deck: ["palm", "palm"] }));
    expect([allowed(tame, "throw:f1:f2"), allowed(tame, "move:a0:f2")]).toEqual([true, true]);
    // The ship it leaves is loose, and stays where it is (reported 2026-12-24).
    const after = press(tame, "move:a0:f2"); expect([hand(after, "a0")?.on, after.foes.map((f) => f.hull), ask(after).caught(after.foes[0]!)]).toEqual(["f2", tame.foes.map((f) => f.hull), false]);
  });
});
