// The rules of the deals (deals/; packages/core/src/deals.ts) that are more than the numbers and lists a deal's file
// sets. Each one is asked where the cage already does the thing it changes, and hands back what it was given in a run
// that plays under another deal or none.

import type { CardDef, CardId, CardUid, EncSim, Game } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards, defOf, drawCards, emitMech, faceOf, loseForRun, playsDeal, raiseTier, shuffleDiscardIntoDraw, toDiscard, topTier } from "../../../../packages/core/src/index.ts";
import type { CageRun, CageState, Cell } from "../types.ts";
import { CAGE } from "../types.ts";
import { STARTER, kindId } from "./cards.ts";
import { cardSaid } from "./named.ts";
import { CRISP } from "./tuning.ts";

const STARTERS: ReadonlySet<CardId> = new Set(STARTER.map(kindId));

/** Whether a card is one of the four kinds his first deck is made of. */
export const isStarter = (card: CardId): boolean => STARTERS.has(card);

// ---------------------------------------------------------------------------
// Enormous Trousers: his whole deck is his hand, a set number of cards a turn, and what he has played comes back once the rest is gone.

/** Whether the run's hand is its deck, so a card that draws has nothing to draw. */
export const holdsWholeDeck = (game: Game): boolean => playsDeal(game, "enormous-trousers");

/** The cards as he holds them: copies side by side, each kind where he got its first, so a hand of thirty can be read. */
function byKind(es: EncSim, uids: readonly CardUid[]): CardUid[] {
  const deck = deckCards(es.run);
  const first = new Map<CardId, number>();
  deck.forEach((c, i) => first.has(c.card) || first.set(c.card, i));
  const at = new Map(deck.map((c, i) => [c.uid, first.get(c.card)! * deck.length + i]));
  return [...uids].sort((a, b) => (at.get(a) ?? 0) - (at.get(b) ?? 0));
}

/** As a fight's first turn starts, before its draw: what he played in the last one and has not had back lies in the discard pile, and the rest is laid out to be held. */
export function openTrousers(es: EncSim, run: CageRun | null): void {
  if (!holdsWholeDeck(es.game)) return;
  const away = new Set(run?.away ?? []);
  for (const uid of es.enc.piles.unseen.filter((u) => away.has(u))) toDiscard(es, uid);
  es.enc.piles.unseen = byKind(es, es.enc.piles.unseen);
}

/**
 * As a turn starts, before its draw: what he has played comes back once nothing he holds or would draw can ever be played
 * (Buffering cannot; a card the room refuses just now can). Hands back how many came.
 */
export function comeBack(es: EncSim): number {
  if (!holdsWholeDeck(es.game)) return 0;
  const piles = es.enc.piles;
  const rest = [...piles.hand.map((h) => h.uid), ...piles.window, ...piles.unseen];
  if (rest.some((uid) => faceOf(es.game, es.run, uid) !== null)) return 0;
  const back = piles.discard;
  piles.unseen = byKind(es, [...piles.unseen, ...back]);
  piles.discard = [];
  return back.length;
}

/** How many cards a turn starts by drawing, of `chassis` in any other run: every card he does not hold and has not played. */
export function trousersDraw(es: EncSim, chassis: number): number {
  return holdsWholeDeck(es.game) ? es.enc.piles.window.length + es.enc.piles.unseen.length : chassis;
}

/** As a fight ends: the cards he does not hold, which stay played in the next one. */
export function playedStill(es: EncSim): Pick<CageRun, "away"> {
  if (!holdsWholeDeck(es.game)) return {};
  const { hand, window, unseen } = es.enc.piles;
  const held = new Set<CardUid>([...hand.map((h) => h.uid), ...window, ...unseen]);
  return { away: deckCards(es.run).flatMap((c) => (held.has(c.uid) ? [] : [c.uid])) };
}

// ---------------------------------------------------------------------------
// Same Again Porridge: any card that is not a starter is gone for good once played, and makes the next starter better.

/** Whether a card he found goes for good once played, which makes a starter better. */
export const eatsPorridge = (game: Game): boolean => playsDeal(game, "same-again-porridge");

/** Whether playing this card takes it out of the deck for the rest of the run. */
export const goneOncePlayed = (game: Game, card: Pick<CardDef, "id" | "type">): boolean => eatsPorridge(game) && card.type !== "junk" && !isStarter(card.id);

/**
 * A card's first word to the cage as it is played. It is read here and not as the fight closes, since core has taken the
 * lost cards out of the deck by then, and a card that shuts the last thing in never comes to its own last word.
 */
export function porridgePlay(es: EncSim, s: CageState, uid: CardUid): void {
  const card = es.run.deck[uid];
  if (!eatsPorridge(es.game) || card === undefined || es.enc.piles.resolving !== uid) return;
  if (goneOncePlayed(es.game, cardDef(es.game.content, card.card))) {
    if (card.lifetime === "encounter") return;
    loseForRun(es, uid);
    const name = cardSaid(es, uid);
    emitMech(es, CAGE, "gone", 1, () => `${name} is gone for good.`, { card: uid });
    s.better = (s.better ?? 0) + 1;
  } else if ((s.better ?? 0) > 0 && card.tier < topTier(es.game)) {
    s.better = s.better! - 1;
    raiseTier(es, uid);
  }
}

/** The cards of his hand that playing now would make better, by uid. */
export function betterNow(es: EncSim, s: CageState): readonly CardUid[] {
  if (!eatsPorridge(es.game) || (s.better ?? 0) <= 0) return [];
  return es.enc.piles.hand.map((h) => h.uid).filter((uid) => isStarter(es.run.deck[uid]!.card) && es.run.deck[uid]!.tier < topTier(es.game));
}

// ---------------------------------------------------------------------------
// Back-to-Front Earmuffs: every quiet card is loud and every loud card quiet, which the deal's file sets card by card.

/** Whether the first hand's Block card must be a quiet one: here every Block card in his first deck shouts. */
export const firstBlockIsQuiet = (game: Game): boolean => !playsDeal(game, "back-to-front-earmuffs");

// ---------------------------------------------------------------------------
// One More Crisp: one card held at a time, the next one up as it is done, until he stops or Buffering comes up.

/** Whether he holds one card, and the next comes up as it is played. */
export const holdsOne = (game: Game): boolean => playsDeal(game, "one-more-crisp");

/** Whether a card that draws draws nothing: his whole deck is his hand already, or the next card comes up without it. */
export const drawsNothing = (game: Game): boolean => holdsWholeDeck(game) || holdsOne(game);

/** How many cards a turn starts by drawing here: one, or none while one he kept is still in his hand. */
export const oneDraw = (es: EncSim): number => (es.enc.piles.hand.length === 0 ? 1 : 0);

const isJunk = (es: EncSim, uid: CardUid): boolean => defOf(es.game, es.run, uid).type === "junk";

/**
 * Before the turn's `nth` card comes up: where it is one of the first `CRISP.safe`, Buffering on top of the draw pile goes
 * one card down, so a turn is never over before it has begun. With nothing under it, it goes to the discard pile and the
 * pile is shuffled first.
 */
function neverEarly(es: EncSim, nth: number): void {
  if (nth > CRISP.safe) return;
  const piles = es.enc.piles;
  if (piles.window.length > 0) return;
  if (piles.unseen.length > 0 && piles.unseen.every((uid) => isJunk(es, uid)) && comesBack(es).length > 0) for (const uid of [...piles.unseen]) toDiscard(es, uid);
  if (piles.unseen.length === 0) shuffleDiscardIntoDraw(es);
  const next = piles.unseen.findIndex((uid) => !isJunk(es, uid));
  if (next > 0) piles.unseen.unshift(...piles.unseen.splice(next, 1));
}

/** The cards of the discard pile a shuffle now would bring back: not the ones played this turn. */
const comesBack = (es: EncSim): readonly CardUid[] => es.enc.piles.discard.filter((uid) => !(es.enc.turnState.out ?? []).includes(uid));

/** As a turn starts, before its draw: the first card up is never Buffering. */
export function neverFirst(es: EncSim): void {
  if (holdsOne(es.game)) neverEarly(es, 1);
}

/** As a card is done: the next comes up, unless he holds one still. */
export function nextUp(es: EncSim): void {
  if (!holdsOne(es.game) || es.enc.outcome !== null || es.enc.piles.hand.length > 0) return;
  neverEarly(es, es.enc.turnState.played + 1);
  drawCards(es, 1);
}

/** The cards the next one comes from, how many of them would stop him, and how many more come up before one could; null in any other run, and once one has. */
export function comesNext(es: EncSim): { readonly of: number; readonly stops: number; readonly safe: number } | null {
  const piles = es.enc.piles;
  if (!holdsOne(es.game) || piles.hand.some((h) => isJunk(es, h.uid))) return null;
  const good = (uids: readonly CardUid[]): number => uids.filter((uid) => !isJunk(es, uid)).length;
  const pile = piles.unseen.length > 0 ? piles.unseen : comesBack(es);
  const early = Math.max(0, Math.min(CRISP.safe - es.enc.turnState.played - piles.hand.length, good([...new Set([...pile, ...comesBack(es)])])));
  if (early === 0 && good(pile) < pile.length) return { of: pile.length, stops: pile.length - good(pile), safe: 0 };
  const safe = good(pile) < pile.length ? early : Math.max(early, pile.length);
  return { of: Math.max(good(pile), safe), stops: 0, safe };
}

/** Whether a card that has come up ends his turn and bursts the cage. */
export const stopsHim = (es: EncSim, card: CardUid): boolean => holdsOne(es.game) && isJunk(es, card);

// ---------------------------------------------------------------------------
// A Cell for Two: the heads in the cage pair off as they run in. A pair pushes only its panic, and whoever is left over
// pushes twice as hard.

/** Whether the heads in the cage pair off, and push by it (rules.ts `pairOf`). */
export const pairsOff = (game: Game): boolean => playsDeal(game, "a-cell-for-two");

// ---------------------------------------------------------------------------
// Shush Storage: an intern and everyone he shut in last fight sleep in the cage, each a head for his cards. A loud card
// wakes them for the turn, and then each pushes (rules.ts; tuning.ts `STORAGE`).

/** Whether last fight's things sleep in this one's cage. */
export const keepsSleepers = (game: Game): boolean => playsDeal(game, "shush-storage");

/** Who sleeps in the cage as a fight starts: the intern, and everyone shut in the fight before. */
export const sleepersOf = (es: EncSim, run: CageRun | null): Pick<CageState, "stored"> => (keepsSleepers(es.game) ? { stored: { who: run?.last ?? [], awake: false } } : {});

/** How many heads sleep in the cage: the intern's, and one for each of them. */
export const asleepIn = (s: CageState): number => (s.stored === undefined ? 0 : 1 + s.stored.who.length);

/** As a fight ends: the things its doors shut in, who sleep in the next one's cage. */
export const shutInLast = (es: EncSim, cells: readonly Cell[]): Pick<CageRun, "last"> => (keepsSleepers(es.game) ? { last: cells.flatMap((c) => c.kinds) } : {});
