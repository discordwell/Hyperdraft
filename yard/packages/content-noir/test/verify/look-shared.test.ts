// The shared look at the draw pile (core's `scry` op and its one pending choice, `scryPlace`). The owner, 2026-12-20: "show the
// next X cards and let you sort them". What it must not show is scry-hidden.test.ts's.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalAction, legalActions, step } from "@yard/core";
import { POST, caseOf, edit, enc, gameWith, play, see, skill, start, symbolsGoal } from "./helpers.ts";

const g = gameWith({
  cases: [caseOf("d_look", { enemies: [POST], steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never }] })],
  cards: [skill("look", ["book"], [{ op: "scry", n: 3 }]), skill("look_draw", ["book"], [{ op: "scry", n: 3 }, { op: "draw", n: 1 }]), skill("blank", [], [])],
});
/** The card given played from a first hand with four blanks (uids 1 to 5), with `below` more under it (6 on), all but `drawn` of them discarded. */
const looked = (card: string, below: number, drawn = below): GameState =>
  play(g, edit(start(g, { case: "d_look", deck: [card, ...Array.from({ length: 4 + below }, () => "blank")] }), (s) => { const p = enc(s).piles; p.discard = p.unseen.splice(drawn) as never; }), 1);
/** What the look shows, in draw order. */
const shown = (s: GameState): number[] | null => { const p = see(s, g).pending; return p?.choice === "scryPlace" ? [...p.window, ...p.revealed].map((c) => c.uid as number) : null; };
/** The cards to keep, front first, by its key, as the page's DONE sends it. */
const keep = (s: GameState, ...cards: number[]): GameState => {
  const l = legalAction(g, s, `scryPlace:${cards.join(",")}`), r = l === null ? null : step(g, s, l.action);
  if (r === null || !r.ok) throw new Error(`scryPlace:${cards.join(",")} refused`);
  return r.state;
};

describe("the look at the next cards", () => {
  it("shows them in the order they come, takes any order of any of them for its answer, and discards the rest", () => {
    const s = looked("look", 4);
    expect([shown(s), legalActions(g, s).every((l) => l.action.t === "scryPlace")]).toEqual([[6, 7, 8], true]);
    const { piles, pending } = enc(keep(s, 8, 6));
    expect([piles.window, piles.discard.includes(7 as never), pending]).toEqual([[8, 6], true, null]);
    // Only the cards shown, each once.
    expect(["6,6", "9"].map((x) => legalAction(g, s, `scryPlace:${x}`))).toEqual([null, null]);
  });

  it("shows what there is of a short pile, nothing of none, and shuffles the discard pile in once to go on", () => {
    expect([shown(looked("look", 2)), shown(looked("look_draw", 0))]).toEqual([[6, 7], null]);
    const s = looked("look", 4, 1), [first, second, third] = shown(s)!;
    expect(first).toBe(6);
    const { piles } = enc(keep(s, third!));
    expect(piles.window).toEqual([third]);
    // What it leaves out is discarded after the shuffle, not shuffled in by it.
    expect(piles.discard).toEqual(expect.arrayContaining([6, second]));
  });

  it("then the card's draw takes the first card kept, the same from a save made while it waits", () => {
    const s = looked("look_draw", 4), after = keep(s, 8, 6);
    expect([enc(after).piles.hand.some((h) => h.uid === 8), enc(after).piles.window]).toEqual([true, [6]]);
    expect(keep(JSON.parse(JSON.stringify(s)) as GameState, 8, 6)).toEqual(after);
  });
});
