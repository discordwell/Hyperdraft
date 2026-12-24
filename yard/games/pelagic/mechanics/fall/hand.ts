// The hand (rules 2). Six cards on turn 1 with two or three sources among them, then three a turn; and never a turn's start
// without a source to lay, or without a card to play, while her deck has one. She keeps the whole hand from turn to turn,
// a card nothing plays as much as any other, and as her turn ends what is over the limit goes to the spent pile.

import type { CardUid, EncSim, Game, RunState } from "../../../../packages/core/src/index.ts";
import { shuffleDiscardIntoDraw } from "../../../../packages/core/src/index.ts";
import type { FallState } from "../types.ts";
import { FALL_EV } from "../types.ts";
import { tell } from "./queue.ts";
import { fallTuning } from "./tuning.ts";
import { kindOf, moveCard } from "./verbs/card.ts";

/** The module's `draw`: the opening's cards on turn 1, then the turn's. What a relic of core's adds to the chassis's draw stays added. */
export function fallDraw(es: EncSim, _s: FallState, chassis: number): number {
  const { draw, hand } = fallTuning(es.game);
  return (es.enc.turn > 1 ? draw.perTurn : hand.opening) + Math.max(0, chassis - es.game.content.tuning.draw);
}

/** The module's `keepsHand`: all of it. What is over the limit has gone by then (`spendExtra`). */
export const wholeHand = (es: EncSim): readonly CardUid[] => es.enc.piles.hand.map((h) => h.uid);

/** How many cards she keeps as a turn ends. */
export function handLimit(game: Game, run: RunState): number {
  const { hand } = fallTuning(game);
  return run.act >= hand.lateAct ? hand.late : hand.limit;
}
/** The limit she had until this turn, on the first turn of the first fight past the change; null on every other. */
export function limitWas(es: EncSim): number | null {
  const { run, enc, game } = es;
  const { hand } = fallTuning(game);
  const late = (act: number): boolean => act >= hand.lateAct;
  const first = enc.turn === 1 && late(run.act) && run.closed.length > 0 && !run.closed.some((c) => late(game.content.cases[c]?.act ?? 0));
  return first && hand.limit !== hand.late ? hand.limit : null;
}
/** How many cards are over the limit now. */
export const handExtra = (es: EncSim): number => Math.max(0, es.enc.piles.hand.length - handLimit(es.game, es.run));

/** Her cards, the oldest first, in the order they go when there are too many: those she named, then the newest. */
export const goingFirst = <C extends number | null>(cards: readonly C[], named: readonly number[]): readonly C[] => [
  ...named.flatMap((u) => cards.filter((c) => c === u)),
  ...[...cards].reverse().filter((c) => c === null || !named.includes(c)),
];

/** Spends what is over the limit: the cards she named first, then the newest. */
export function spendExtra(es: EncSim, s: FallState, named: readonly number[]): void {
  const held = es.enc.piles.hand.map((h) => h.uid as number);
  for (const uid of goingFirst(held, named).slice(0, handExtra(es))) {
    moveCard(es, s, uid, "spent");
    tell(es, s, FALL_EV.spend, uid, { who: { c: uid }, cause: { by: "rule", key: "hand" } });
  }
}

/**
 * As a turn starts, a moment before its draw: brings cards up from the deck so that the draw leaves her holding what the
 * rule promises, the same way for every seed. The next card of the kind that is missing comes in place of the draw's last
 * card, which stays on top of the deck, a card she put there herself (the window) as much as any other. Nothing is done
 * where the deck holds none. A deck too small for the draw takes back the spent pile first, as the draw itself would.
 */
export function sureDraw(es: EncSim, s: FallState): void {
  const { draw } = fallTuning(es.game);
  const { piles } = es.enc;
  const n = Math.min(es.game.content.economy.handCap - piles.hand.length, fallDraw(es, s, es.game.content.tuning.draw));
  if (piles.window.length + piles.unseen.length < n && piles.discard.length > 0) {
    const last = piles.unseen;
    piles.unseen = [];
    shuffleDiscardIntoDraw(es);
    piles.unseen = [...last, ...piles.unseen];
  }
  /** A source, or a card to play; Hard's Silt is neither, for nothing plays it. */
  const isA = (uid: CardUid, source: boolean): boolean => ((kind) => kind !== null && (kind === "source") === source)(kindOf(es, uid));
  /** How many sources, or cards to play, she would hold after the draw. */
  const held = (source: boolean): number => [...piles.hand.map((h) => h.uid), ...[...piles.window, ...piles.unseen].slice(0, n)].filter((u) => isA(u, source)).length;
  /** Cards brought up so far: the last of the window, as far as the draw goes. */
  let brought = 0;
  /** Puts the next one below the draw into it; false where the deck holds none, or the draw has no other card to give up. */
  const bring = (source: boolean): boolean => {
    const { window, unseen } = piles;
    const known = window.length;
    const at = [...window, ...unseen].findIndex((u, i) => i >= n && isA(u, source));
    if (at < 0 || brought >= n) return false;
    const [uid] = at < known ? window.splice(at, 1) : unseen.splice(at - known, 1);
    // A card nobody has seen makes way by itself. Of those on top, the last that was not brought goes just below the draw.
    const to = Math.min(known, n - 1);
    const out = known < n ? [] : window.splice(n - 1 - brought, 1);
    window.splice(to, 0, uid!, ...out);
    brought += 1;
    es.log.emit({ e: "cardMoved", card: uid!, from: at < known ? "window" : "unseen", to: "window", index: to });
    for (const card of out) es.log.emit({ e: "cardMoved", card, from: "window", to: "window", index: to + 1 });
    return true;
  };
  const first = es.enc.turn <= 1;
  const least = first ? draw.sources[0] : 1;
  while (held(true) < least && bring(true));
  if (first) while (held(true) > draw.sources[1] && bring(false));
  // A card to play, where she keeps the sources the rule promises.
  if (held(false) === 0 && held(true) > least) bring(false);
}
