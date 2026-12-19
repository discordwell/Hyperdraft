// The hand (T4 unit fall-play; the architect's headers, 2026-12-19; 3.2 steps 1 and 6, promises 3 and 19). The hand is
// kept by core's `pocket` alone (promise 28); the limit is the fall's: at the turn's end the extra over `handLimit` go
// to the spent pile by core's `toDiscard`, the payload's `;spend:` cards first and then the newest (the rightmost).
//
// The opening six are the top of the draw pile as the fight starts (core forms the pile before the modules' `init`):
// the fall reads them there, and a six with no source or nothing but sources is dealt again by shuffling the pile once
// more with the fight's own keyed shuffle, before anything is drawn. An `init` may only order the draw pile (core holds
// it), and that is all a redeal does. The turn-one draw then takes the six and one more.

import type { CardUid, EncSim, Game, RunState } from "../../../../packages/core/src/index.ts";
import { emitMech, rngKeys, rollShuffle, toDiscard } from "../../../../packages/core/src/index.ts";
import type { FallState } from "../types.ts";
import { FALL, FALL_EV } from "../types.ts";
import { cardOf } from "./data.ts";
import { fallTuning } from "./tuning.ts";

/** The opening's size under F11: six, or seven under `seven`. */
export function openingSize(game: Game): number {
  const t = fallTuning(game);
  return t.opening === "seven" ? 7 : t.hand.opening;
}

/** The module's `draw`: the opening's six before the first turn (seven under F11 `seven`), then one a turn (none on turn one under `noDraw`). */
export function fallDraw(es: EncSim, s: FallState, chassis: number): number {
  void s;
  // The chassis's draw is the content's `tuning.draw` and the relics' draw statics; the fall states its own number and
  // keeps the statics' part.
  const statics = Math.max(0, chassis - es.game.content.tuning.draw);
  if (es.enc.turn > 1) return 1 + statics;
  return openingSize(es.game) + (fallTuning(es.game).opening === "noDraw" ? 0 : 1) + statics;
}

/** The hand's limit: eight, seven from `run.act` 3 (`hand.late` from `hand.lateAct`); seven under F11 `seven`. */
export function handLimit(game: Game, run: RunState): number {
  const t = fallTuning(game);
  const limit = run.act >= t.hand.lateAct ? t.hand.late : t.hand.limit;
  return t.opening === "seven" ? Math.min(limit, 7) : limit;
}

/** How many cards are over the limit now. */
export function handExtra(es: EncSim): number {
  return Math.max(0, es.enc.piles.hand.length - handLimit(es.game, es.run));
}

/** Spends the extra: the named cards still in the hand first, then the newest. Emits `spend` for each. The turn end's first step. */
export function spendExtra(es: EncSim, s: FallState, named: readonly number[]): void {
  void s;
  let extra = handExtra(es);
  const spend = (uid: CardUid): void => {
    toDiscard(es, uid);
    emitMech(es, FALL, FALL_EV.spend, uid as number, undefined, { card: uid });
    extra -= 1;
  };
  for (const n of named) {
    if (extra <= 0) return;
    const held = es.enc.piles.hand.find((h) => (h.uid as number) === n);
    if (held !== undefined) spend(held.uid);
  }
  while (extra > 0) {
    const newest = es.enc.piles.hand[es.enc.piles.hand.length - 1];
    if (newest === undefined) return;
    spend(newest.uid);
  }
}

/** Whether a card is a source, by its fall data. */
const isSource = (es: EncSim, uid: CardUid): boolean => {
  const inst = es.run.deck[uid];
  return inst !== undefined && cardOf(es.game, inst.card)?.kind === "source";
};

/** Whether the opening would be dealt again: no source among it, or nothing but sources. */
export function openingIsBad(es: EncSim, opening: readonly CardUid[]): boolean {
  const sources = opening.filter((u) => isSource(es, u)).length;
  return opening.length > 0 && (sources === 0 || sources === opening.length);
}

/** The opening six with no source, or nothing but sources, go back to the draw pile by the fight's keyed shuffle and six are dealt again, once and free. Emits `dealt`. */
export function dealAgain(es: EncSim, s: FallState): void {
  if (s.dealtAgain) return;
  const piles = es.enc.piles;
  const opening = [...piles.window, ...piles.unseen].slice(0, openingSize(es.game));
  if (!openingIsBad(es, opening)) return;
  // The window is empty as a fight starts (core's rule 95); the whole pile is shuffled again, the six with it.
  const n = es.enc.shuffles + 1;
  const order = rollShuffle(es.run, rngKeys.shuffle(es.enc.key, n), [...piles.window, ...piles.unseen]);
  es.enc.shuffles = n;
  piles.window = [];
  piles.unseen = order;
  es.log.emit({ e: "shuffled", from: "deck", order: [...order] });
  s.dealtAgain = true;
  emitMech(es, FALL, FALL_EV.dealt, 1);
}
