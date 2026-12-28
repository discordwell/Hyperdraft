// The Devil's bills of sale: which card one is nailed to, where it goes when that card leaves the deck, and what he takes
// as Act 3 starts. A bill is on the card, so she knows before she answers which it will be, and can see it after.
//
// It goes to the card of hers whose carriage has activated most this run (`RoadRun.worked`), one that joined later losing a tie, and
// a card she started with only when she has no other. A card has one bill.

import type { CardUid, Game, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards, emitMech, setFlag, wordsOf } from "../../../../packages/core/src/index.ts";
import { BILLED } from "../../content/flags.ts";
import type { TrainRun } from "../types.ts";
import { TRAIN } from "../types.ts";
import { trainTell } from "../train/tells.ts";
import { dropCard, labelOf, onRoad, roadOf } from "./state.ts";

/** The cards he would nail the next `n` bills to, in order. `without`: a card that is leaving the deck. */
export function nextBilled(game: Game, run: RunState, r: TrainRun, n = 1, without: CardUid | null = null): CardUid[] {
  const { bills = [], worked = {} } = roadOf(r);
  const has = (uid: CardUid): number => worked[String(uid)] ?? 0;
  return deckCards(run)
    .flatMap((c) => {
      const def = cardDef(game.content, c.card);
      return def.type === "junk" || c.uid === without || bills.includes(c.uid) ? [] : [{ uid: c.uid, first: def.rarity === "starter" ? 1 : 0 }];
    })
    .sort((a, b) => a.first - b.first || has(b.uid) - has(a.uid) || a.uid - b.uid)
    .slice(0, n)
    .map((c) => c.uid);
}

/** He nails n bills. */
export function nail(sim: Sim, r: TrainRun, n: number): TrainRun {
  const { game, state } = sim;
  const cards = nextBilled(game, state.run, r, n);
  for (const uid of cards) emitMech(sim, TRAIN, "billed", 1, () => trainTell({ by: TRAIN, ev: "billed", n: 1 }, wordsOf(game), labelOf(game, state.run, uid)) ?? "");
  setFlag(sim, BILLED);
  return onRoad(r, { bills: [...(roadOf(r).bills ?? []), ...cards] });
}

/** Each bill on a card that is in the deck: one whose card has left it goes to the next. */
export function rehang(game: Game, run: RunState, r: TrainRun): TrainRun {
  const { bills } = roadOf(r);
  if (bills === undefined || bills.every((uid) => run.deck[uid as CardUid] !== undefined)) return r;
  const kept = onRoad(r, { bills: bills.filter((uid) => run.deck[uid as CardUid] !== undefined) });
  return onRoad(kept, { bills: [...roadOf(kept).bills!, ...nextBilled(game, run, kept, bills.length - roadOf(kept).bills!.length)] });
}

/** Act 3 starts, and he takes what is his: each card with a bill on it, and its carriage. */
export function collect(sim: Sim, r: TrainRun): TrainRun {
  const { bills = [] } = roadOf(r);
  if (bills.length === 0) return r;
  emitMech(sim, TRAIN, "collected", bills.length, () => trainTell({ by: TRAIN, ev: "collected", n: bills.length }, wordsOf(sim.game)) ?? "");
  for (const uid of bills) dropCard(sim, uid as CardUid);
  return onRoad({ ...r, flatcars: Math.max(1, r.flatcars - bills.length) }, { bills: [] });
}

/** "Steam Hammer", "Steam Hammer and Cowhand": the cards he would take. */
export const namesOf = (game: Game, run: RunState, uids: readonly number[]): string => uids.map((uid) => labelOf(game, run, uid)).join(" and ");

/** A bill on these cards, by uid, and what it will cost. */
export type Bill = { readonly cards: readonly number[]; readonly words: string };
export const billOn = (game: Game, run: RunState, cards: readonly number[]): Bill => ({ cards, words: billWords(game, run, cards) });

/** What a bill on these cards will cost, and when. */
export const billWords = (game: Game, run: RunState, uids: readonly number[]): string =>
  `He takes ${namesOf(game, run, uids)} and ${uids.length === 1 ? "a carriage" : `${uids.length} carriages`} for good as Act 3 starts.`;
