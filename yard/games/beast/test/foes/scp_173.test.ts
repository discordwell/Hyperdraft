// SCP-173 (mechanics/cage/foes/scp_173.ts): it makes its move unless the last card of his turn was aimed at it.

import { describe, expect, it } from "vitest";
import { STANDS } from "../../mechanics/cage/foes/scp_173.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, moveOf, playIn } from "../helpers/foe-fight.ts";

const SNAP = { key: "scp_173", move: "Snap" } as const;
const HAND = ["surprise", "duck", "surprise", "hello", "prize", "last_one"] as const;
/** Snap over its head, at his hand's cards one after another: each its place in `HAND`, and whom it is aimed at. */
const after = (f: FoeFight, ...plays: readonly (readonly [card: number, at?: number])[]): FoeFight => plays.reduce((g, [card, at]) => playIn(g, card, at), f);
const lost = (f: FoeFight): number => asShown(f).lost;

describe("SCP-173", () => {
  it("loses its move while the last card he played was aimed at it, and has it back as he plays anything else", () => {
    const f = foeFight([SNAP], HAND);
    expect(lineOf(f, 0).foe?.says).toContain("aim your last card of the turn at it, or it moves");
    const [looked, away, again] = [after(f, [0, 0]), after(f, [0, 0], [1]), after(f, [0, 0], [1], [2, 0])];
    expect([f, looked, away, again].map((g) => [moveOf(g, 0), lineOf(g, 0).foe?.lostBy === "watched"])).toEqual([["Snap 14", false], ["Hesitate", true], ["Snap 14", false], ["Hesitate", true]]);
    // Duck is 5 Block.
    expect([f, looked, away, again].map(lost)).toEqual([14, 0, 14 - 5, 0]);
  });

  it("is not looked at by a card that is only loud, by one aimed at another, or by Last One In", () => {
    // Last One In wants one at half its nerve.
    const f = foeFight([SNAP, { key: "clerk", fright: lineOf(foeFight(["clerk"]), 0).nerve - 6 }], HAND);
    for (const g of [after(f, [0, 0], [3]), after(f, [0, 0], [2, 1]), after(f, [0, 0], [5])]) expect(moveOf(g, 0)).toBe("Snap 14");
  });

  it("loses for good the move a prize takes, looked at or not", () => {
    const f = foeFight([SNAP], HAND);
    for (const g of [after(f, [4, 0], [1]), after(f, [0, 0], [4, 0], [1])]) {
      expect([moveOf(g, 0), lineOf(g, 0).marks.map((m) => m.id), lost(g)]).toEqual(["Hesitate", ["prize"], 0]);
    }
  });

  it("goes on with its order after a turn he looked, and counts a step for each move it made", () => {
    const f = foeFight(["scp_173"], HAND, { pile: HAND });
    const steps = (g: FoeFight): number => lineOf(g, 0).foe?.steps ?? 0;
    const [moved, held] = [asShown(f).after, asShown(after(f, [0, 0])).after];
    expect([moved, held].map((g) => [moveOf(g, 0), steps(g), lineOf(g, 0).foe?.lostBy === "watched"])).toEqual([["Scrape Closer 6", 1, false], ["Scrape Closer 6", 0, false]]);
  });

  // Regression (a first-time player, 2026-12-22): they looked at it on turn one, nothing on the screen marked it held, and it
  // wound up all the same.
  it("does not wind up while he looks on turn one: its sign is crossed out at once, and next turn it winds up again", () => {
    // As its room has it open: it winds up, and its order is still to begin.
    const f = foeFight([{ key: "scp_173", move: STANDS }], HAND, { pile: HAND, before: (es) => void (es.enc.enemies[0]!.cursor.taken = 0) });
    const at = (g: FoeFight): string => moveOf(g, 0);
    const winds = "Stand in the Light: winds up, and hits for 14 next turn";
    const [looked, away] = [after(f, [0, 0]), after(f, [0, 0], [1])];
    expect([f, looked, away].map((g) => [at(g), lineOf(g, 0).foe?.lostBy])).toEqual([[winds, undefined], ["Hesitate", "watched"], [winds, undefined]]);
    const [held, moved] = [asShown(looked), asShown(away)];
    expect([held, moved].map((t) => [t.lost, t.signs.map((x) => [x.kind, x.n]), at(t.after)])).toEqual([[0, [], winds], [0, [["winds", 14]], "Snap 14"]]);
    // The turn after goes on as if the first had not been.
    expect(at(asShown(held.after).after)).toBe("Snap 14");
  });
});
