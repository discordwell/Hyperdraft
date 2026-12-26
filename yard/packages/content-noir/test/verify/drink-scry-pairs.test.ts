// Drink (rules 80-84), scry and the window (85-90) and pairs (91-94), on a case nobody moves in.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardUid, legalActions, parseSpendPayload } from "@yard/core";
import { accepted, caseOf, edit, enc, end, gameWith, play as playOf, POST, scryKeep, see as seeOf, skill, start, sym, symbolsGoal } from "./helpers.ts";

const g = gameWith({
  cases: [caseOf("d_post", { enemies: [POST], steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never }] })],
  cards: [
    sym("v_none"), sym("v_boot", "boot"), sym("v_lens", "lens"), sym("v_lips", "lips"), sym("v_wild", "wild"),
    skill("v_scry1", ["book"], [{ op: "scry", n: 1 }]),
    skill("v_scry3", ["book"], [{ op: "scry", n: 3 }]),
    skill("v_paired_block", ["boot"], [{ op: "if", cond: { cond: "paired" }, then: [{ op: "block", amount: 9 }], else: [{ op: "block", amount: 1 }] }]),
    skill("v_draw1", ["key"], [{ op: "draw", n: 1 }]),
  ],
});
const begin = (...first: string[]): GameState => start(g, { case: "d_post", deck: [...first, ...Array<string>(12 - first.length).fill("v_none")] });
const play = (s: GameState, card: number): GameState => playOf(g, s, card);
const drunk = (s: GameState, n: number): GameState => edit(s, (c) => { enc(c).player.drunk = n; });

describe("Drink", () => {
  it("adds what it says, wears off by one a turn, and is nothing when it is spent (rules 10, 80, 82)", () => {
    const s = begin("shot_of_rye", "bathtub_gin"), levels = [play(s, 1), play(s, 2), end(g, drunk(s, 3)), end(g, s), end(g, s, [1])].map((x) => enc(x).player.drunk);
    expect(levels[0]).toBeGreaterThan(0);
    expect(levels[1]).toBeGreaterThan(levels[0]!);
    expect(levels.slice(2)).toEqual([2, 0, 0]);
  });

  // 2026-12-03: rule 84 is retired; the bill (rules 165-172) costs the next turn, never this turn's spends.
  it("rule 84 retired: spend limit 2 at Drunk 2, 3 and 4", () => {
    const s = begin("fast_talk", "v_boot", "v_boot", "v_boot", "v_boot", "v_boot");
    const most = (x: GameState) => Math.max(...legalActions(g, x).map((a) => (a.action.t === "endTurn" ? parseSpendPayload(a.action.payload)!.spend.length : 0)));
    expect([2, 3, 4].map((n) => most(drunk(s, n)))).toEqual([2, 2, 2]);
    // Fast Talk's one more counts there too.
    expect(most(play(drunk(s, 4), 1))).toBe(3);
  });
});

// R13, 2026-12-06 (BRIEF 5.12).
describe("scry and the window", () => {
  const shows = (s: GameState) => { const { pending } = seeOf(s, g); return pending?.choice !== "scryPlace" ? null : [pending.window, pending.revealed].map((cs) => cs.map((c) => c.uid as number)); };
  const piles = (s: GameState) => enc(s).piles;

  it("the owner's example: scry 3, keep 2 rearranged, discard 1, then scry 3 shows 5 cards, the first 2 in their places", () => {
    let s = play(begin("v_scry3", "v_scry3"), 1);
    expect(shows(s)).toEqual([[], [6, 7, 8]]);
    s = scryKeep(g, s, [7, 6]);
    s = play(s, 2);
    expect(shows(s)).toEqual([[7, 6], [9, 10, 11]]);
    // The discarded card is gone: no answer may name it.
    expect(accepted(g, s, { t: "scryPlace", window: [cardUid(8)] })).toBe(false);
    // The new cards go in between the first ones, and a card the first scry kept may be discarded now.
    s = scryKeep(g, s, [9, 7, 11]);
    expect([piles(s).window, piles(s).discard]).toEqual([[9, 7, 11], [8, 1, 6, 10, 2]]);
  });

  it("you draw from the front of the window", () => {
    const s = scryKeep(g, play(begin("v_scry3", "v_draw1"), 1), [8, 6]);
    expect(piles(play(s, 2)).hand.at(-1)?.uid).toBe(8);
  });

  it("the owner: \"when my draw pile is too small, scrying should force a shuffle\", the window kept on top", () => {
    // Shuffle 2's order, top first, as deck indices: cards 9, 7, 10.
    const s = edit(start(g, { case: "d_post", deck: ["v_scry3", ...Array<string>(9).fill("v_none")], shuffles: [[8, 6, 9]] }), (c) => { const p = enc(c).piles; p.window = [6] as never; p.unseen = [8] as never; p.discard = [9, 7, 10] as never; });
    const looking = play(s, 1);
    expect([shows(looking), piles(looking).unseen, piles(looking).discard]).toEqual([[[6], [8, 9, 7]], [10], []]);
    // What this scry discards goes to the discard pile after the shuffle.
    expect(piles(scryKeep(g, looking, [7, 6])).discard).toEqual([8, 9, 1]);
  });

  // Regression (scry look, defect 5, 2026-12-06): such a scry did nothing, so the window could not be reworked.
  it("with nothing unseen and an empty discard pile, a scry shows the window to order", () => {
    const s = play(edit(begin("v_scry1"), (c) => { const p = enc(c).piles; p.window = p.unseen.splice(0) as never; }), 1);
    const window = [...piles(s).window];
    expect([shows(s), window.length > 1]).toEqual([[window, []], true]);
    expect(piles(scryKeep(g, s, [...window].reverse())).window).toEqual([...window].reverse());
  });
});

describe("pairs", () => {
  const paired = (s: GameState) => enc(s).piles.hand.filter((h) => h.paired).map((h) => h.uid as number);

  it("a card pairs as it is drawn with the one on its left when they share a symbol; a wild shares any, a card with none shares none (rules 91, 92)", () => {
    expect(paired(begin("v_boot", "v_boot", "v_lens", "v_boot"))).toEqual([1, 2]);
    expect(paired(begin("v_boot", "v_wild", "v_none", "v_wild"))).toEqual([1, 2]);
  });

  it("stays paired when its neighbour is played, does what `Paired:` says only then, and comes back to the hand without it (rules 93, 94)", () => {
    const s = begin("v_boot", "v_paired_block");
    expect(enc(play(play(s, 1), 2)).player.block).toBe(9);
    expect(enc(play(begin("v_lens", "v_paired_block"), 2)).player.block).toBe(1);
    const again = start(g, { case: "d_post", deck: ["v_boot", "v_boot", "v_none", "v_none", "v_none", "v_lens"], shuffles: [[0, 2, 1, 3, 4]] });
    expect([paired(again), paired(end(g, again))]).toEqual([[1, 2], []]);
  });

  it("a Pocket card keeps its place, and pairs with the first card drawn next turn", () => {
    const s = end(g, begin("ace_in_the_hole", "v_none", "v_none", "v_none", "v_none", "v_lips"));
    expect(paired(s)).toEqual([1, 6]);
  });
});
