// The hand: what is drawn, gained, spent and lost of cards, energy, health and money; what a card drawn is heard as; and
// what holds of the hand and the draw. Playing a card and laying one are play.ts.
//
// - A draw is one thing: every card of it is in the hand before the first of them is heard, and each is heard with its
//   own number, so "your third card this turn" is one card.
// - Cards drawn and energy gained once the turn is ending are kept for the next turn, for they would go with the hand.
//   They are drawn cards all the same: counted, and heard.

import type { Drew, TrainCtx } from "../../types.ts";
import { SCALE_COUNTS, countOf } from "../../types.ts";
import type { Doing } from "../acts.ts";
import { amount } from "../acts.ts";
import { counted } from "../face.ts";
import { happens, hear, tallied } from "../hear.ts";
import type { Family } from "../rows.ts";
import { actToBuild, hearsToBuild, holdToBuild, tallyToBuild } from "../rows.ts";
import type { Chain } from "../run.ts";
import { giveEnergy, startChain } from "../run.ts";
import { alone, cards, clause, numberWord, ordinal } from "../say.ts";
import { PRICE } from "../worth.ts";

/** Cards the train draws: now, or as the turn ends for the next turn, told at once in the foes' turn (types.ts `next`). */
function draws(ctx: TrainCtx, n: number): Drew {
  if (n <= 0) return { n: 0, cinders: 0 };
  if (ctx.s.turn.ending === null) return ctx.port.draw(n);
  ctx.s.next.draw += n;
  if (ctx.s.turn.lineup !== null) ctx.port.emit("later", n);
  return { n, cinders: 0 };
}

/** Each time the discard pile has gone into the draw pile since the last look is heard: a draw that ran out sent it, core's own as a turn starts among them, or an act did. */
export function hearShuffles(ctx: TrainCtx, chain: Chain): void {
  while (countOf(ctx.s.fight, "shuffled") < ctx.port.shuffles()) happens(ctx, "shuffled", {}, chain);
}

/** Each card of a draw is counted and heard, `past` for one past the turn's first hand; the shuffle it made, if any, before them. */
function hearDrawn(ctx: TrainCtx, drew: Drew, past: boolean, chain: Chain): void {
  hearShuffles(ctx, chain);
  if (drew.n <= 0) return;
  const nth = tallied(ctx, "drawn", drew.n);
  const nthPast = past ? tallied(ctx, "drawnPast", drew.n) : null;
  const nthCinder = drew.cinders > 0 ? tallied(ctx, "cinderDrawn", drew.cinders) : null;
  const each = (n: number, times: { readonly turn: number; readonly fight: number }, what: "drawn" | "drawnPast" | "cinderDrawn"): void => {
    if (!ctx.port.uses(what)) return;
    for (let i = 0; i < n; i++) hear(ctx, what, {}, { turn: times.turn + i, fight: times.fight + i }, chain);
  };
  each(drew.n, nth, "drawn");
  if (nthPast !== null) each(drew.n, nthPast, "drawnPast");
  if (nthCinder !== null) each(drew.cinders, nthCinder, "cinderDrawn");
}

/** Draws n cards past the turn's first hand. Returns how many there were. */
export function drawCards(ctx: TrainCtx, n: number, chain: Chain): number {
  const drew = draws(ctx, n);
  hearDrawn(ctx, drew, true, chain);
  return drew.n;
}

/**
 * The turn's first hand, heard as the turn's pass hears it: a carriage that will sit out the pass (Drag, a boarder) does
 * not hear it (promise 6; T5 r1 finding 5: a Dining Car the screen said sat out for Drag paid its energy, as the opening
 * draw was heard outside the run).
 */
export const hearFirstHand = (ctx: TrainCtx, drew: Drew): void => hearDrawn(ctx, drew, false, startChain());

export const HAND: Family<
  "draw" | "energy" | "loseHealth" | "heal" | "scrip" | "discard" | "drawTo" | "shuffle" | "couple" | "return" | "next",
  "drawn" | "drawnPast" | "hand" | "energy" | "scrip" | "health",
  "drawn" | "drawnPast" | "cinderDrawn" | "shuffled" | "fight" | "won",
  "moreDraw" | "keepHand" | "handBack" | "moreEnergy"
> = {
  acts: {
    draw: {
      does: (ctx, a, d: Doing) => void drawCards(ctx, amount(ctx, d, a), d.chain),
      // 2026-12-13, LN216: one card is "a card", as the owner's Salvage Crew says it.
      says: (a, w) => counted(a, w, (n) => `draw ${cards(n)}`, (n) => `${numberWord(n)} more`),
      worth: (a, v) => v.count(a) * PRICE.draw,
    },
    energy: {
      does: (ctx, a, d: Doing) => giveEnergy(ctx, amount(ctx, d, a)),
      says: (a, w) => counted(a, w, (n) => `gain ${n} energy`),
      worth: (a, v) => v.count(a) * PRICE.energy,
    },
    loseHealth: actToBuild("loseHealth"),
    heal: actToBuild("heal"),
    scrip: actToBuild("scrip"),
    discard: actToBuild("discard"),
    drawTo: actToBuild("drawTo"),
    shuffle: actToBuild("shuffle"),
    couple: actToBuild("couple"),
    return: actToBuild("return"),
    next: actToBuild("next"),
  },
  tallies: {
    drawnPast: {
      reads: (ctx) => ctx.s.turn.count.drawnPast ?? 0,
      each: "card drawn this turn past your hand",
      many: "cards drawn this turn past your hand",
      asks: (least) => (least === 1 ? "if you've drawn past your hand this turn" : `if you've drawn ${numberWord(least)} cards past your hand this turn`),
      mean: 1,
      found: 0.5,
      grows: SCALE_COUNTS.drawnPast,
    },
    drawn: {
      reads: (ctx) => ctx.s.turn.count.drawn ?? 0,
      each: "card you've drawn this turn",
      many: "cards you've drawn this turn",
      asks: (least) => `if you've drawn ${least === 1 ? "a card" : `${numberWord(least)} cards`} this turn`,
      mean: 6.5,
      found: 1,
      grows: SCALE_COUNTS.drawn,
    },
    hand: tallyToBuild("hand"),
    energy: tallyToBuild("energy"),
    scrip: tallyToBuild("scrip"),
    health: tallyToBuild("health"),
  },
  hears: {
    // 2026-12-13, LN217: the owner's Dining Car, "Whenever you draw your third card this turn, gain 1 energy."
    drawn: { says: () => "you draw a card", opens: (which) => (which.nth === undefined ? null : `whenever you draw your ${which.nth.map(ordinal).join(" or ")} card this turn`), often: 6 },
    drawnPast: { says: () => "you draw a card past your hand", opens: (which) => (which.nth === undefined ? null : `whenever you draw your ${which.nth.map(ordinal).join(" or ")} card this turn past your hand`), often: 1, grows: SCALE_COUNTS.drawnPast },
    cinderDrawn: hearsToBuild("cinderDrawn"),
    shuffled: hearsToBuild("shuffled"),
    fight: hearsToBuild("fight"),
    won: hearsToBuild("won"),
  },
  holds: {
    moreDraw: {
      stack: "add",
      says: (a) => alone(`draw ${Math.abs(a.n)} ${a.n > 0 ? "more" : "fewer"} ${Math.abs(a.n) === 1 ? "card" : "cards"} each turn${a.from === undefined ? "" : ` from turn ${a.from} on`}`),
      worth: (a) => a.n * PRICE.draw,
    },
    keepHand: holdToBuild("keepHand", "any"),
    handBack: holdToBuild("handBack", "add"),
    moreEnergy: holdToBuild("moreEnergy", "add"),
  },
};
