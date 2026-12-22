// The cards that stay at home. She owns every card she takes (core's `run.deck`); those listed in `FallRun.home` are in no
// fight. A card taken goes into the deck and another comes out, one she started with while there is one, the one she has cast
// least; the deck never holds fewer than the act's least beside its sources. All of it only where a card can be left at home (`FallTuning.collection`).
//
// `FallRun.cast` has a row for every such card from the moment it is placed, so one without a row has just been taken.

import type { CardInstance, Game, RunState, SettingOffer, Sim } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards, emitMech, gainedOnTheWay } from "../../../../packages/core/src/index.ts";
import type { FallRun } from "../types.ts";
import { FALL } from "../types.ts";
import { sourcesLine } from "./button.ts";
import { cardOf, faceAt, idOf } from "./data.ts";
import { TOGETHER } from "./run.ts";
import { fallTuning } from "./tuning.ts";

/** The cards she took last that no new card sends home: one just taken has not had a fight to be cast in. */
const FRESH = 2;

/** How many cards beside its sources a deck holds at least in this act. */
export const leastIn = (game: Game, act: number): number => fallTuning(game).least[Math.min(Math.max(act, 1), 3) - 1]!;

/** A follower or a trick: what the least counts, and what a new card may send home. */
const counts = (game: Game, c: CardInstance): boolean => {
  const kind = cardOf(game, c.card)?.kind;
  return kind === "follower" || kind === "trick";
};
/** What may be left at home: any card but a plain source, which follows the deck, and Hard's silt. */
const canStay = (game: Game, c: CardInstance): boolean => {
  const card = cardOf(game, c.card);
  return card !== null && card.source?.basic !== true;
};
/** Her cards, in the order she came by them. */
const owned = (run: RunState): CardInstance[] => deckCards(run).sort((a, b) => a.uid - b.uid);
const castOf = (r: FallRun, c: CardInstance): number => r.cast[c.uid] ?? 0;
/** A card of her own choosing: taken on the way or practised; and Bosun and Whisk, who came with her. */
const hers = (c: CardInstance): boolean => gainedOnTheWay(c) || c.tier > 0 || TOGETHER.some((key) => idOf(key) === c.card);
/** All the mana a card asks as it is, whole. */
const costOf = (game: Game, c: CardInstance): number => {
  const card = cardOf(game, c.card);
  if (card === null) return 0;
  const { generic, pips } = faceAt(card, c.tier).cost;
  return generic + Object.values(pips).reduce((n, x) => n + x, 0);
};

/** A row for each follower and trick she starts with, so none of them reads as just taken. */
export const firstRows = (game: Game, run: RunState): Record<string, number> => Object.fromEntries(owned(run).filter((c) => counts(game, c)).map((c) => [c.uid, 0]));

/**
 * The run's state with every card in its place: a card just taken goes in, and where the deck then holds more than the
 * least, the card cast least goes home: of those she started with while any is left, then of those that are `hers`, never
 * one of the last two taken before it. Of those cast alike, one that has the most of its like beside it (a third Rockfish
 * before the first Nip), then the cheapest, then the oldest. A deck below the least, as an act begins or a card is given
 * up, is filled from home: hers first, then the most cast, then the newest.
 */
export function placed(game: Game, run: RunState, r: FallRun): FallRun {
  const all = owned(run);
  const mine = all.filter((c) => counts(game, c));
  const taken = mine.filter((c) => r.cast[c.uid] === undefined);
  const cast = Object.fromEntries(all.filter((c) => r.cast[c.uid] !== undefined || taken.includes(c)).map((c) => [c.uid, castOf(r, c)]));
  if (!fallTuning(game).collection) return { ...r, home: [], cast };
  const home = new Set(r.home.filter((uid) => all.some((c) => c.uid === uid)));
  const least = leastIn(game, run.act);
  const down = (): CardInstance[] => mine.filter((c) => !home.has(c.uid));
  const own = (c: CardInstance): number => Number(hers(c));
  for (const one of taken) {
    const fresh = new Set(mine.filter((c) => c.uid < one.uid && gainedOnTheWay(c)).slice(-FRESH));
    const like = (c: CardInstance): number => down().filter((x) => x.card === c.card && x.tier === c.tier).length;
    const out = down()
      .filter((c) => c.uid < one.uid && !fresh.has(c))
      .sort((a, b) => own(a) - own(b) || castOf(r, a) - castOf(r, b) || like(b) - like(a) || costOf(game, a) - costOf(game, b) || a.uid - b.uid)[0];
    if (out !== undefined && down().length > least) home.add(out.uid);
  }
  const back = mine.filter((c) => home.has(c.uid)).sort((a, b) => own(b) - own(a) || castOf(r, b) - castOf(r, a) || b.uid - a.uid);
  while (down().length < least && back.length > 0) home.delete(back.shift()!.uid);
  return { ...r, home: [...home].sort((a, b) => a - b), cast };
}

const nameOf = (game: Game, c: CardInstance): string => `${cardDef(game.content, c.card).name}${c.tier > 0 ? "+" : ""}`;

const HOME = "home";
const DOWN = "down";

/** Says who went home and who came back since `before`: she took a card, and another left the deck for it. */
export function tellHome(sim: Sim, before: FallRun, after: FallRun): void {
  for (const c of owned(sim.state.run)) {
    const [was, is] = [before.home.includes(c.uid), after.home.includes(c.uid)];
    if (was !== is) emitMech(sim, FALL, is ? HOME : DOWN, c.uid, () => (is ? `${nameOf(sim.game, c)} stays at home from here on.` : `${nameOf(sim.game, c)} is in the deck again.`));
  }
}

/**
 * How a card of hers stands to the deck: it `counts` toward the least; it is `free` to come and go (a special source); it
 * `follows` the deck by itself (a plain source); or it comes `always` (Hard's silt).
 */
export type Stands = "counts" | "free" | "follows" | "always";
export type DeckCard = { readonly uid: number; readonly stands: Stands; readonly home: boolean; readonly cast: number; readonly grown: number };
/**
 * Her cards for the deck's page: who stays home, how often each was cast and what each has grown for the fights to come, the act's least beside how many go down that
 * it counts, and the deck's sources in words. `practice`: what the shop asks for the next one, and `dearer` for the one after it.
 */
export type DeckView = {
  readonly least: number;
  readonly down: number;
  readonly cards: readonly DeckCard[];
  readonly sources: string;
  readonly practice: number;
  readonly dearer: number;
};

export function deckView(game: Game, run: RunState, r: FallRun): DeckView {
  const all = owned(run);
  const cards = all.map((c): DeckCard => ({
    uid: c.uid as number,
    stands: counts(game, c) ? "counts" : canStay(game, c) ? "free" : cardOf(game, c.card) === null ? "always" : "follows",
    home: r.home.includes(c.uid),
    cast: castOf(r, c),
    grown: (r.grown?.[String(c.uid)] ?? 0) + (r.next?.[String(c.uid)] ?? 0),
  }));
  return { least: leastIn(game, run.act), down: cards.filter((c) => c.stands === "counts" && !c.home).length, cards, sources: sourcesLine(game, all.filter((c) => !r.home.includes(c.uid))), practice: practicePrice(game, r), dearer: practicePrice(game, r) + fallTuning(game).practice.more };
}

/** What the next practice at the shop costs. */
export const practicePrice = (game: Game, r: FallRun | null): number => fallTuning(game).practice.price + fallTuning(game).practice.more * (r?.practised ?? 0);

/** Each card she can leave at home or put back, as a setting between fights. */
export function homeMenu(game: Game, run: RunState, r: FallRun): SettingOffer[] {
  if (!fallTuning(game).collection) return [];
  const all = owned(run).filter((c) => canStay(game, c));
  const spare = all.filter((c) => counts(game, c) && !r.home.includes(c.uid)).length > leastIn(game, run.act);
  return all.flatMap((c): SettingOffer[] => {
    const name = nameOf(game, c);
    const now = `cast ${castOf(r, c)} ${castOf(r, c) === 1 ? "time" : "times"}`;
    if (r.home.includes(c.uid)) return [{ payload: `${DOWN}:${c.uid}`, name: `Put ${name} in the deck`, now }];
    return spare || !counts(game, c) ? [{ payload: `${HOME}:${c.uid}`, name: `Leave ${name} at home`, now }] : [];
  });
}

/** The run's state after one of `homeMenu`'s. */
export function setHome(r: FallRun, payload: string): FallRun {
  const [what, uid] = payload.split(":");
  const rest = r.home.filter((x) => x !== Number(uid));
  if (what === DOWN) return { ...r, home: rest };
  if (what === HOME) return { ...r, home: [...rest, Number(uid)].sort((a, b) => a - b) };
  throw new Error(`${payload} is not a card to leave at home or to put back`);
}
