// Rules 86-90 (2026-12-06, BRIEF 5.12): a scry shows the window and the cards it revealed, all at once, and nothing
// else of the draw pile. Over random piles and scry sizes, the observation of a pending scry names only cards that are
// seen; two states that differ only in the order of the cards the scry did not reach observe the same and list the same
// answers, before and after the answer; and a scry larger than the unseen cards reveals them, then the discard pile
// shuffled in, never more cards than there are.

import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { GameState, Observation } from "@yard/core";
import { legalActions, observe, scryShown } from "@yard/core";
import { caseOf, edit, enc, gameWith, play, POST, scryKeep, skill, start, sym, symbolsGoal } from "./helpers.ts";

const big = { key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never };
const SIZES = [1, 2, 3, 4, 5, 6] as const;
const g = gameWith({ cases: [caseOf("h_post", { enemies: [POST], steps: [big] })], cards: [sym("h_none"), ...SIZES.map((n) => skill(`h_scry${n}`, ["book"], [{ op: "scry", n }]))] });
const DECK = 24;

/** Every card uid the screen shows in a pile or a choice (the deck list names every card, so it is left out). */
function shownUids(o: Observation): Set<number> {
  const v = o.screen;
  if (v.view !== "encounter") return new Set();
  const p = v.pending;
  const cards = [...v.hand, ...v.window, ...v.discard, ...v.exhausted, ...v.habits, ...(p?.choice === "scryPlace" ? [...p.window, ...p.revealed] : [])];
  return new Set(cards.map((c) => c.uid as number));
}

/** Card 1 scries n; the hand is cards 1 to 5; then `w` cards in the window, `u` unseen, `d` in the discard pile, the rest exhausted. */
function setUp(n: number, w: number, u: number, d: number): GameState {
  const s = start(g, { case: "h_post", deck: [`h_scry${n}`, ...Array<string>(DECK - 1).fill("h_none")] });
  return edit(s, (c) => {
    const p = enc(c).piles;
    const rest = Array.from({ length: DECK - 5 }, (_, i) => i + 6) as never[];
    p.window = rest.slice(0, w);
    p.unseen = rest.slice(w, w + u);
    p.discard = rest.slice(w + u, w + u + d);
    p.exhausted = rest.slice(w + u + d);
  });
}

/** The list with its part from `from` on rotated by 1 to its length less 1, so it differs whenever that part holds two or more cards. */
const rotateFrom = (xs: readonly number[], from: number, k: number): number[] => {
  const tail = xs.slice(from);
  const r = tail.length < 2 ? 0 : 1 + (k % (tail.length - 1));
  return [...xs.slice(0, from), ...tail.slice(r), ...tail.slice(0, r)];
};

describe("a scry shows only what it revealed (rules 86-90)", () => {
  it("over random piles: the screen names only seen cards, the cards a scry did not reach stay hidden, and it reveals no more than there are", () => {
    fc.assert(
      fc.property(fc.constantFrom(...SIZES), fc.integer({ min: 0, max: 4 }), fc.integer({ min: 0, max: 8 }), fc.integer({ min: 0, max: 6 }), fc.nat(50), fc.nat(50), (n, w, u, d, k, pick) => {
        const before = setUp(n, w, u, d);
        const unseen0 = [...enc(before).piles.unseen] as number[];
        const after = play(g, before, 1);
        const p = enc(after).pending?.choice;
        if (u + d === 0) {
          // Rule 90: nothing left anywhere, so nothing is revealed; rule 86: the window still shows, to order, and with
          // no window no choice opens (scry look, defect 5, 2026-12-06).
          expect(p ?? null).toEqual(w === 0 ? null : { choice: "scryPlace", revealed: [], shuffledAt: null });
          return;
        }
        if (p?.choice !== "scryPlace") throw new Error("a scry should be pending");
        // It reveals the unseen cards first, in order, then from the discard pile shuffled in, and no more than there are.
        expect(p.revealed.length).toBe(Math.min(n, u + d));
        expect(p.revealed.slice(0, Math.min(n, u))).toEqual(unseen0.slice(0, Math.min(n, u)));
        expect(p.shuffledAt).toBe(n > u && d > 0 ? u : null);
        const o = observe(g, after);
        if (o.screen.view !== "encounter" || o.screen.pending?.choice !== "scryPlace") throw new Error("the screen should show the scry");
        expect([...o.screen.pending.window, ...o.screen.pending.revealed].map((c) => c.uid)).toEqual(scryShown(enc(after)));
        const hidden = enc(after).piles.unseen as number[];
        for (const uid of shownUids(o)) expect(hidden).not.toContain(uid);
        expect(o.screen.unseenCount).toBe(hidden.length);
        // A twin whose cards below the scry's reach lie in another order looks the same and offers the same answers.
        const twin = n <= u ? play(g, edit(before, (c) => void (enc(c).piles.unseen = rotateFrom(unseen0, n, k) as never)), 1) : edit(after, (c) => void (enc(c).piles.unseen = rotateFrom(hidden, 0, k) as never));
        expect(JSON.stringify(observe(g, twin))).toBe(JSON.stringify(o));
        expect(legalActions(g, twin).map((l) => l.key)).toEqual(legalActions(g, after).map((l) => l.key));
        // The same answer on both, any order of any shown cards, still shows them the same.
        const shown = scryShown(enc(after));
        const keep = rotateFrom(shown, 0, pick).filter((_, i) => (pick >> i) % 2 === 0);
        expect(JSON.stringify(observe(g, scryKeep(g, twin, keep)))).toBe(JSON.stringify(observe(g, scryKeep(g, after, keep))));
      }),
      { numRuns: 300, seed: 1206 },
    );
  });
});
