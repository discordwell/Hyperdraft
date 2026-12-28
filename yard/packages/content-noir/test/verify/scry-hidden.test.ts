// Rules 86-90 (2026-12-06, BRIEF 5.12): a scry shows the window and the cards it revealed, and nothing else of the draw pile.
// Over many piles and sizes: the page names only cards that are seen, it reveals no more than there are, and two piles that
// differ only below the scry's reach look the same and offer the same answers, before and after the answer.

import { expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { legalActions, observe, scryShown } from "@yard/core";
import { caseOf, edit, enc, gameWith, play, POST, scryKeep, see, skill, start, sym, symbolsGoal } from "./helpers.ts";

const SIZES = [1, 3, 6];
const g = gameWith({ cases: [caseOf("h_post", { enemies: [POST], steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never }] })], cards: [sym("none"), ...SIZES.map((n) => skill(`scry${n}`, ["book"], [{ op: "scry", n }]))] });
const DECK = 24;

/** Card 1 scries n; the hand is cards 1 to 5; then `w` cards in the window, `u` unseen, `d` in the discard pile, the rest exhausted. */
const setUp = (n: number, w: number, u: number, d: number): GameState =>
  edit(start(g, { case: "h_post", deck: [`scry${n}`, ...Array<string>(DECK - 1).fill("none")] }), (c) => {
    const rest = Array.from({ length: DECK - 5 }, (_, i) => i + 6) as never[];
    Object.assign(enc(c).piles, { window: rest.slice(0, w), unseen: rest.slice(w, w + u), discard: rest.slice(w + u, w + u + d), exhausted: rest.slice(w + u + d) });
  });
/** The same state with the hidden cards from `from` on in another order. */
const twinOf = (s: GameState, from: number): GameState => edit(s, (c) => { const p = enc(c).piles; p.unseen = [...p.unseen.slice(0, from), ...p.unseen.slice(from).reverse()]; });
/** Every card the page names in a pile or a choice (the deck list names every card, so it is left out). */
const named = (v: EncounterView): unknown[] => [...v.hand, ...v.window, ...v.discard, ...v.exhausted, ...v.habits, ...(v.pending?.choice === "scryPlace" ? [...v.pending.window, ...v.pending.revealed] : [])].map((c) => c.uid);

it("a scry shows only what it revealed", () => {
  for (const n of SIZES) for (const w of [0, 2]) for (const u of [0, 1, 4, 8]) for (const d of [0, 5]) {
    const at = `scry ${n}, window ${w}, unseen ${u}, discard ${d}`, before = setUp(n, w, u, d), after = play(g, before, 1), p = enc(after).pending?.choice;
    // Rule 90: nothing left anywhere, so nothing is revealed; the window still shows, to order, and with none no choice opens.
    if (u + d === 0 && w === 0) { expect(p, at).toBeUndefined(); continue; }
    if (p?.choice !== "scryPlace") throw new Error(`${at}: no scry`);
    expect([p.revealed.length, p.revealed.slice(0, u)], at).toEqual([Math.min(n, u + d), enc(before).piles.unseen.slice(0, n)]);
    const hidden = enc(after).piles.unseen;
    expect([named(see(after, g)).filter((c) => hidden.includes(c as never)), see(after, g).unseenCount], at).toEqual([[], hidden.length]);
    const twin = n <= u ? play(g, twinOf(before, n), 1) : twinOf(after, 0);
    const keep = scryShown(enc(after)).filter((_, i) => i % 2 === 0).reverse();
    for (const [x, y] of [[after, twin], [scryKeep(g, after, keep), scryKeep(g, twin, keep)]] as const) {
      expect(observe(g, y), at).toEqual(observe(g, x));
      expect(legalActions(g, y).map((l) => l.key), at).toEqual(legalActions(g, x).map((l) => l.key));
    }
  }
});
