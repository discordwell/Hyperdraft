// The hand (T4 unit fall-play; the architect's headers, 2026-12-19; 3.2 steps 1 and 6, promises 3 and 19). The hand is
// kept by core's `pocket` alone (promise 28); the limit is the fall's: at the turn's end the extra over `handLimit` go
// to the spent pile by core's `toDiscard`, the payload's `;spend:` cards first and then the newest (the rightmost).
//
// The opening is the top of the draw pile as the fight starts (core forms the pile before the modules' `init`). Under
// every form of the draw but `sure`, the fall reads it there, and an opening with no source or nothing but sources is
// dealt again by shuffling the pile once more with the fight's own keyed shuffle, before anything is drawn. An `init`
// may only order the draw pile (core holds it), and that is all a redeal does. The turn-one draw then takes the opening
// and the turn's own cards.
//
// F15, the draw (2026-12-21: the owner found that a large opening and a one-card draw favour tiny decks, and that screw
// and flood are no fun; he asked for the draw fixed by the game, or for the next three shown and one picked). Its forms:
// - `redeal`, as built before: the redeal above, then `perTurn` cards a turn;
// - `even`: every shuffle of her deck spreads its sources evenly through it (`spread`: one source in each stretch of
//   the deck's length over its sources, at a place in the stretch the shuffle gave it), so they come at a steady pace;
//   the redeal stays. The game does it to her deck; no ability of hers is used;
// - `sure`: the cards a turn's draw brings are fixed as the turn starts (`sureDraw`): turn one's hand holds two or three
//   sources, and no later turn starts without a source to lay or a card to play while her deck holds one. The next such
//   card in the deck comes in place of the draw's last, which stays on top; what a look left on top still comes first;
// - `pick`: each turn's draw (turn one's too) shows the top `shown` cards of her deck and she takes one; the others go
//   to the bottom, as a look's let-go cards do. It waits as a stored effect of this turn (core's `delayed`), where a
//   choice can pause, and a turn whose draw the ink's bill takes has none.

import type { CardUid, EffectSource, EncSim, Frame, Game, Op, RunState } from "../../../../packages/core/src/index.ts";
import { beginScry, drawCards, emitMech, rngKeys, rollShuffle, shuffleDiscardIntoDraw, toDiscard } from "../../../../packages/core/src/index.ts";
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

/** The cards a turn's draw brings by itself: `perTurn`, or none under `pick`, whose draw is the pick (`storePick`). */
const turnDraw = (game: Game): number => {
  const d = fallTuning(game).draw;
  return d.form === "pick" ? 0 : d.perTurn;
};

/** The module's `draw`: the opening's six before the first turn (seven under F11 `seven`), then the turn's draw (none on turn one under `noDraw`). */
export function fallDraw(es: EncSim, s: FallState, chassis: number): number {
  void s;
  // The chassis's draw is the content's `tuning.draw` and the relics' draw statics; the fall states its own number and
  // keeps the statics' part.
  const statics = Math.max(0, chassis - es.game.content.tuning.draw);
  if (es.enc.turn > 1) return turnDraw(es.game) + statics;
  return openingSize(es.game) + (fallTuning(es.game).opening === "noDraw" ? 0 : turnDraw(es.game)) + statics;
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
  spreadNow(es, s);
}

/** The opening as a fight starts: `even` spreads the sources first, then a bad six is dealt again once (`sure` fixes turn one's draw instead). Called by `initFall`. */
export function dealOpening(es: EncSim, s: FallState): void {
  if (fallTuning(es.game).draw.form === "sure") return;
  spreadNow(es, s);
  dealAgain(es, s);
}

// ---- F15 `even`: the sources spread --------------------------------------------------------------------------------

/**
 * `order` with its sources spread evenly, the same for every seed: the deck's length is cut into as many stretches as it
 * holds sources, and the nth source of the shuffle stands in the nth stretch, at the place its own place in the shuffle
 * gives (that place, counted round the stretch's length); every other card keeps the shuffle's order around them. A
 * deck of only sources, or of none, is as shuffled.
 */
export function spread(es: EncSim, order: readonly CardUid[]): CardUid[] {
  const n = order.length;
  const sources = order.filter((u) => isSource(es, u));
  const k = sources.length;
  if (k === 0 || k === n) return [...order];
  const out: (CardUid | null)[] = new Array<CardUid | null>(n).fill(null);
  sources.forEach((u, j) => {
    const lo = Math.floor((j * n) / k);
    const hi = Math.floor(((j + 1) * n) / k);
    out[lo + (order.indexOf(u) % (hi - lo))] = u;
  });
  const rest = order.filter((u) => !isSource(es, u));
  let r = 0;
  return out.map((u) => u ?? rest[r++]!);
}

/**
 * `even`: once each shuffle, the cards still unseen (under any a look kept on top) are spread (`spread`). At a turn's
 * start whose draw comes (the ink's bill takes none), an empty deck takes back the spent pile here, a moment before the
 * draw would, so the turn's draw is spread too. Emits the order as a shuffle of the deck, which the screen and the
 * samples read as any shuffle.
 */
export function spreadNow(es: EncSim, s: FallState): void {
  if (fallTuning(es.game).draw.form !== "even") return;
  const piles = es.enc.piles;
  const draws = es.enc.turn > 0 && inkOf(es)?.owed?.draw !== true;
  if (draws && piles.window.length === 0 && piles.unseen.length === 0 && piles.discard.length > 0) shuffleDiscardIntoDraw(es);
  if (s.spreadAt === es.enc.shuffles) return;
  s.spreadAt = es.enc.shuffles;
  const order = spread(es, piles.unseen);
  if (order.every((u, i) => u === piles.unseen[i])) return;
  piles.unseen = order;
  es.log.emit({ e: "shuffled", from: "deck", order: [...order] });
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
 * where the deck holds none, and the cards a look left on top (the window) come first, as she left them. An empty deck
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

// ---- F15 `pick`: the draw shows the top cards and she takes one ----------------------------------------------------

/** The pick's operations, a word to the fall from its own source (core's `mech` op routes it to `enemyOp`). */
export const PICK = "pick";
export const PICKED = "picked:";
const MODULE: EffectSource = { src: "module", id: FALL };
const pickedOp = (shown: readonly number[]): Op => ({ op: "mech", id: FALL, ev: `${PICKED}${JSON.stringify(shown)}`, n: 0 });

/**
 * `pick`, as her turn starts: the turn's draw is stored for this turn (core runs the turn's stored effects after its own
 * draw and the turn-start triggers), unless the ink's bill takes this turn's draw, turn one's draw is none (F11
 * `noDraw`), or her hand is full.
 */
export function storePick(es: EncSim, s: FallState): void {
  void s;
  const t = fallTuning(es.game);
  if (t.draw.form !== "pick") return;
  if (es.enc.turn === 1 && t.opening === "noDraw") return;
  if (inkOf(es)?.owed?.draw === true) return;
  if (es.enc.piles.hand.length >= es.game.content.economy.handCap) return;
  es.enc.delayed.push({ effect: [{ op: "mech", id: FALL, ev: PICK, n: t.draw.shown }], source: MODULE, turn: es.enc.turn });
}

/** The pick's operations: `pick` shows the top cards (core's scry, taking one), `picked:` takes the one she kept. */
export function pickOp(es: EncSim, s: FallState, ev: string, n: number): void {
  if (ev === PICK) return showPick(es, n);
  takePick(es, s, JSON.parse(ev.slice(PICKED.length)) as number[]);
}

/** Shows the top `n` cards (a window a look kept counts among them, and one more is always shown) and waits for her pick. */
function showPick(es: EncSim, n: number): void {
  const ctx = { source: MODULE, target: null, subject: null, paired: false };
  const top = es.stack.length;
  const frame: Frame = { effect: [pickedOp([])], next: 0, ctx, done: null };
  es.stack.push(frame);
  beginScry(es, Math.max(1, n - es.enc.piles.window.length), 1);
  const pending = es.enc.pending;
  if (pending !== null && pending.choice.choice === "scryPlace") {
    // The scry paused with the whole stack, the continuation on top: name the cards it showed, so the take can find them.
    const shown = [...es.enc.piles.window, ...pending.choice.revealed].map((u) => u as number);
    const f = pending.stack[top];
    if (f !== undefined) pending.stack[top] = { ...f, effect: [pickedOp(shown)] };
  } else {
    // Nothing to show (her deck and spent pile are empty): nothing is drawn.
    es.stack.splice(top, 1);
  }
}

/** Takes her pick into the hand: the first card she kept on top, or the first shown if she kept none; the others go to the bottom, in the order shown. */
function takePick(es: EncSim, s: FallState, shown: readonly number[]): void {
  void s;
  const piles = es.enc.piles;
  const take = (piles.window.find((u) => shown.includes(u as number)) ?? shown[0]) as CardUid | undefined;
  if (take === undefined) return;
  if (piles.window[0] !== take) {
    const was = piles.window.indexOf(take);
    if (was >= 0) piles.window.splice(was, 1);
    const spent = piles.discard.indexOf(take);
    if (spent >= 0) piles.discard.splice(spent, 1);
    piles.window.unshift(take);
    es.log.emit({ e: "cardMoved", card: take, from: was >= 0 ? "window" : "discard", to: "window", index: 0 });
  }
  drawCards(es, 1);
  emitMech(es, FALL, FALL_EV.pick, shown.length, undefined, { card: take });
  for (const n of shown) {
    const uid = n as CardUid;
    if (uid === take) continue;
    const inWindow = piles.window.indexOf(uid);
    const inSpent = piles.discard.indexOf(uid);
    if (inWindow >= 0) piles.window.splice(inWindow, 1);
    else if (inSpent >= 0) piles.discard.splice(inSpent, 1);
    else continue;
    piles.unseen.push(uid);
    es.log.emit({ e: "cardMoved", card: uid, from: inWindow >= 0 ? "window" : "discard", to: "unseen", index: piles.unseen.length - 1 });
  }
}
