// The `draw` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: zones.drawCards.
// Text, for example: draw 1 card; draw 2 cards

import type { OpOf } from "../ops.ts";
import type { OpModule, TextCtx } from "../rules.ts";
import { drawCards } from "../engine/zones.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, shownAmount, words } from "../text/grammar.ts";

/**
 * How many cards a draw of a card in your hand can bring now (rules 18, 20): the room in the hand, where the cards you mean to
 * spend lie until the turn ends, or what is left to draw. Null where it draws later, or that cannot be known. Regression (a
 * player on Hard, 2026-12-24): "Draw 5" with three in the slots gave 3 without a word.
 */
function reach(tc: TextCtx): { readonly n: number; readonly by: "hand" | "pile" } | null {
  if (tc.inHand !== true || tc.combat === null || tc.combat.countsUnknown === true) return null;
  const { hand, window, unseen, discard } = tc.combat.es.enc.piles;
  const [room, left] = [tc.game.content.economy.handCap - hand.length, window.length + unseen.length + discard.length];
  return room <= left ? { n: Math.max(0, room), by: "hand" } : { n: left, by: "pile" };
}

const untilFull = (tc: TextCtx, op: OpOf<"draw">): boolean => typeof op.n === "number" && op.n >= tc.game.content.economy.handCap;

export const draw: OpModule<"draw"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    if (n <= 0) return;
    const had = new Set(es.enc.piles.hand.map((h) => h.uid));
    drawCards(es, n);
    if (op.free === true) for (const h of es.enc.piles.hand) if (!had.has(h.uid)) h.free = true;
  },
  text(op, tc) {
    if (untilFull(tc, op)) return "draw until your hand is full";
    const now = reach(tc);
    const free = op.free !== true ? "" : op.n === 1 ? "that costs nothing and stays in your hand until you use it" : "that cost nothing and stay in your hand until you use them";
    return words("draw", quantity(tc, op.n, (n) => (n === 1 ? "card" : "cards"), { things: true, ...(now === null ? {} : { fix: (n: number) => Math.min(n, now.n) }) }), free);
  },
  less(op, tc) {
    const now = reach(tc);
    if (now === null || untilFull(tc, op) || (shownAmount(tc, op.n) ?? 0) <= now.n) return null;
    if (now.by === "hand") return `Your hand holds ${tc.game.content.economy.handCap} cards at most, those you're about to spend too.`;
    return now.n === 0 ? "You have no more cards to draw." : `You have only ${now.n} more to draw.`;
  },
};
