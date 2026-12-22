// The hand (T4 unit fall-play; the architect's headers, 2026-12-19; 3.2 steps 1 and 6, promises 3 and 19). The hand is
// kept by core's `pocket` alone (promise 28); the limit is the fall's: at the turn's end the extra over `handLimit` go
// to the spent pile by core's `toDiscard`, the payload's `;spend:` cards first and then the newest (the rightmost).
//
// F15, the draw (2026-12-21: the owner found that a large opening and a one-card draw favour tiny decks, and that screw
// and flood are no fun; he asked for the draw fixed by the game). Its two forms:
// - `sure`, the standing one: the cards a turn's draw brings are fixed as the turn starts (`sureDraw`): turn one's hand
//   holds two or three sources, and no later turn starts without a source to lay or a card to play while her deck holds
//   one. The next such card in the deck comes in place of the draw's last, which stays on top for the next turn;
// - `redeal`, as built before, the arm it is compared with: the opening is the top of the draw pile as the fight starts
//   (core forms the pile before the modules' `init`), and one with no source or nothing but sources is dealt again by
//   shuffling the pile once more with the fight's own keyed shuffle, before anything is drawn. An `init` may only order
//   the draw pile (core holds it), and that is all a redeal does. Then `perTurn` cards a turn, as the deck lies.

import type { CardUid, EncSim, Game, RunState } from "../../../../packages/core/src/index.ts";
import { emitMech, rngKeys, rollShuffle, shuffleDiscardIntoDraw, toDiscard } from "../../../../packages/core/src/index.ts";
import { inkOf } from "../state.ts";
import type { FallState } from "../types.ts";
import { FALL, FALL_EV } from "../types.ts";
import { cardOf } from "./data.ts";
import { fallTuning } from "./tuning.ts";

/** The opening's size under F11: six, or seven under `seven`. */
export function openingSize(game: Game): number {
  const t = fallTuning(game);
  return t.opening === "seven" ? 7 : t.hand.opening;
}

/** The module's `draw`: the opening's six before the first turn (seven under F11 `seven`), then the turn's draw (none on turn one under `noDraw`). */
export function fallDraw(es: EncSim, s: FallState, chassis: number): number {
  void s;
  // The chassis's draw is the content's `tuning.draw` and the relics' draw statics; the fall states its own number and
  // keeps the statics' part.
  const statics = Math.max(0, chassis - es.game.content.tuning.draw);
  const { draw, opening } = fallTuning(es.game);
  if (es.enc.turn > 1) return draw.perTurn + statics;
  return openingSize(es.game) + (opening === "noDraw" ? 0 : draw.perTurn) + statics;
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
  // `sure` fixes turn one's draw instead.
  if (s.dealtAgain || fallTuning(es.game).draw.form === "sure") return;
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

// ---- F15 `sure`: the draw never leaves her without a source or without a card to play ---------------------------------

type Kind = "source" | "spell" | "neither";
const kindOf = (es: EncSim, uid: CardUid): Kind => {
  const inst = es.run.deck[uid];
  const kind = inst === undefined ? undefined : cardOf(es.game, inst.card)?.kind;
  return kind === undefined ? "neither" : kind === "source" ? "source" : "spell";
};

/**
 * `sure`, as a turn starts, a moment before its draw: brings cards up from the deck so the draw leaves her holding what
 * the form promises, the same way for every seed. Turn one's hand holds `sources[0]` to `sources[1]` sources; each
 * later turn holds one source and one card to play (a follower or a trick) at least. The next card of the kind that is
 * missing comes in place of the draw's last card, which stays on top of the deck for the next turn. Nothing is done
 * where the deck holds none, and a card already on top (the window) comes first: one a look took with her hand full. An empty deck
 * takes back the spent pile first, as the draw itself would.
 */
export function sureDraw(es: EncSim, s: FallState): void {
  const { draw } = fallTuning(es.game);
  if (draw.form !== "sure") return;
  const { piles } = es.enc;
  const bill = inkOf(es)?.owed?.draw === true ? 1 : 0;
  const n = Math.min(es.game.content.economy.handCap - piles.hand.length, fallDraw(es, s, es.game.content.tuning.draw) - bill);
  if (piles.window.length + piles.unseen.length < n && piles.discard.length > 0) {
    const last = piles.unseen;
    piles.unseen = [];
    shuffleDiscardIntoDraw(es);
    piles.unseen = [...last, ...piles.unseen];
  }
  /** The draw's cards still taken blind off the top of the unseen pile. */
  const blind = (): number => Math.max(0, n - piles.window.length);
  /** How many of a kind she would hold after the draw, with `fewer` of its blind cards left on the deck. */
  const held = (k: Kind, fewer = 0): number =>
    [...piles.hand.map((h) => h.uid), ...piles.window.slice(0, n), ...piles.unseen.slice(0, Math.max(0, blind() - fewer))].filter((u) => kindOf(es, u) === k).length;
  /** Puts the next card of a kind below the draw on top, after any already there; false where the deck holds none. */
  const bring = (k: Kind): boolean => {
    const at = piles.unseen.findIndex((u, i) => i >= blind() && kindOf(es, u) === k);
    if (at < 0) return false;
    const [uid] = piles.unseen.splice(at, 1);
    piles.window.push(uid!);
    es.log.emit({ e: "cardMoved", card: uid!, from: "unseen", to: "window", index: piles.window.length - 1 });
    return true;
  };
  const first = es.enc.turn <= 1;
  const least = first ? draw.sources[0] : 1;
  while (blind() > 0 && held("source") < least && bring("source"));
  if (first) while (blind() > 0 && held("source") > draw.sources[1] && bring("spell"));
  // A card to play, where the draw keeps its source or has room to bring one after it.
  if (held("spell") === 0 && blind() > 0 && (held("source", 1) >= least || blind() > 1) && bring("spell")) {
    while (blind() > 0 && held("source") < least && bring("source"));
  }
}
