// The shared look at the draw pile (core's `scry` op and its one pending choice, `scryPlace`; the owner, 2026-12-20:
// "show the next X cards and let you sort them"), its engine rules in one place, played through the real engine on the
// first game's pack: the cards shown in draw order, any order of them as the answer, a pile shorter than the look, an
// empty one, a reshuffle, a card that draws after its look, the look saved and loaded while it waits, and the same seed
// giving the same result. The shell's screen for it is packages/shell/src/ui/Sort.tsx; Beast's Sneak Peek through it is
// games/beast/client/test/stops.test.tsx.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalAction, legalActions, observe, step } from "@yard/core";
import { POST, caseOf, edit, enc, gameWith, play, skill, start, symbolsGoal } from "./helpers.ts";

const big = { key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never };
const g = gameWith({
  cases: [caseOf("d_look", { enemies: [POST], steps: [big] })],
  cards: [skill("v_look3", ["book"], [{ op: "scry", n: 3 }]), skill("v_look3_draw", ["book"], [{ op: "scry", n: 3 }, { op: "draw", n: 1 }]), skill("v_blank", [], [])],
});

/** A fight whose first hand is the card given and four blanks (uids 1 to 5), with `below` more blanks under it (6 on). */
const fight = (card: string, below: number): GameState => start(g, { case: "d_look", deck: [card, ...Array.from({ length: 4 + below }, () => "v_blank")] });

/** What the look shows now, in draw order: the window's cards, then those it turned up. */
function shown(s: GameState): { readonly cards: number[]; readonly shuffledAt: number | null } | null {
  const o = observe(g, s);
  if (o.screen.view !== "encounter" || o.screen.pending?.choice !== "scryPlace") return null;
  return { cards: [...o.screen.pending.window, ...o.screen.pending.revealed].map((c) => c.uid as number), shuffledAt: o.screen.pending.shuffledAt };
}

/** Answers the look with the cards to keep, front first, by its key, as the shell's DONE sends it. */
function answer(s: GameState, keep: readonly number[]): { readonly state: GameState; readonly events: unknown } {
  const l = legalAction(g, s, `scryPlace:${keep.join(",")}`);
  if (l === null) throw new Error(`scryPlace:${keep.join(",")} refused`);
  const r = step(g, s, l.action);
  if (!r.ok) throw new Error("rejected");
  return { state: r.state, events: r.events };
}

const hand = (s: GameState): number[] => enc(s).piles.hand.map((h) => h.uid as number);

describe("the shared look (core scry)", () => {
  it("shows the next X cards in the order they would be drawn, and waits for one answer", () => {
    const s = play(g, fight("v_look3", 4), 1);
    expect(shown(s)).toEqual({ cards: [6, 7, 8], shuffledAt: null });
    // While it waits, the look's answers are all that is legal: no end of the turn, no play.
    expect(legalActions(g, s).every((l) => l.action.t === "scryPlace")).toBe(true);
  });

  it("takes any order of the cards shown as its answer, listed or not, and discards the cards it leaves out", () => {
    const s = play(g, fight("v_look3", 4), 1);
    expect(legalActions(g, s).map((l) => l.key)).not.toContain("scryPlace:8,6");
    const { state } = answer(s, [8, 6]);
    expect(enc(state).piles.window).toEqual([8, 6]);
    expect(enc(state).piles.discard).toContain(7);
    expect(enc(state).pending).toBeNull();
    // Only the cards shown, each once.
    expect(legalAction(g, s, "scryPlace:6,6")).toBeNull();
    expect(legalAction(g, s, "scryPlace:9")).toBeNull();
  });

  it("with fewer cards in the pile than it looks at, shows what there is", () => {
    const s = play(g, fight("v_look3", 2), 1);
    expect(shown(s)).toEqual({ cards: [6, 7], shuffledAt: null });
    expect(enc(answer(s, [7, 6]).state).piles.window).toEqual([7, 6]);
  });

  it("with an empty pile and nothing to shuffle in, shows nothing and the card goes on", () => {
    const s = play(g, fight("v_look3_draw", 0), 1);
    expect(shown(s)).toBeNull();
    expect(enc(s).pending).toBeNull();
    expect(hand(s)).toEqual([2, 3, 4, 5]);
  });

  it("when the pile runs out, shuffles the discard pile in once, below, and shows on; what it discards waits for its answer", () => {
    const s0 = edit(fight("v_look3", 4), (c) => {
      const p = enc(c).piles;
      p.discard = p.unseen.splice(1) as never;
    });
    expect(enc(s0).piles.unseen).toEqual([6]);
    const s = play(g, s0, 1);
    const look = shown(s)!;
    expect(look.cards[0]).toBe(6);
    expect(look.cards).toHaveLength(3);
    expect(look.shuffledAt).toBe(1);
    const { state } = answer(s, [look.cards[2]!]);
    expect(enc(state).piles.window).toEqual([look.cards[2]]);
    // The cards it left out are discarded after the shuffle, not shuffled in by it.
    expect(enc(state).piles.discard).toEqual(expect.arrayContaining([6, look.cards[1]]));
  });

  it("then draws: the card's draw after its look takes the first card kept", () => {
    const s = play(g, fight("v_look3_draw", 4), 1);
    const { state } = answer(s, [8, 6]);
    expect(hand(state)).toContain(8);
    expect(enc(state).piles.window).toEqual([6]);
  });

  it("saved and loaded while it waits, it shows the same cards and answers the same", () => {
    const s = play(g, fight("v_look3_draw", 4), 1);
    const loaded = JSON.parse(JSON.stringify(s)) as GameState;
    expect(shown(loaded)).toEqual(shown(s));
    const a = answer(s, [7, 8]);
    const b = answer(loaded, [7, 8]);
    expect(JSON.stringify(b.state)).toBe(JSON.stringify(a.state));
    expect(JSON.stringify(b.events)).toBe(JSON.stringify(a.events));
  });

  it("the same seed gives the same result, a reshuffle and all", () => {
    const run = () => {
      const s0 = edit(fight("v_look3_draw", 6), (c) => {
        const p = enc(c).piles;
        p.discard = p.unseen.splice(1) as never;
      });
      const s = play(g, s0, 1);
      const look = shown(s)!;
      return { look, after: JSON.stringify(answer(s, [...look.cards].reverse()).state) };
    };
    const a = run();
    const b = run();
    expect(b.look).toEqual(a.look);
    expect(b.after).toBe(a.after);
  });
});
