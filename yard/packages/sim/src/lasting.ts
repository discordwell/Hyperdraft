// What a fight does to the run's own deck, priced. The search plays one fight and values where it leaves it, so a card that
// left the deck for good cost nothing: under a rule that takes the first card played each fight, the search opened with
// its best card and had none of them left at the end (found 2026-12-22). A person feeds such a rule a card he is glad to
// be rid of.
//
// The price is what the deck loses, in health, over the fights to come. Where a module of the game says what a whole deck
// is worth in a fight (core `Mechanic.deckWorth`), it is that worth after the fight less before it. Everywhere else a draw
// of the lost card becomes a draw of another card of the deck, so a card counts by how far its worth stands above the mean
// of the cards there; the worth is the run policy's own, the one it takes, buys and removes cards by. Either way a starter
// that drags the deck down is a gain to lose and a chosen card a loss, and a card that came in for good is the same sum
// the other way round. How many fights a card stands for is reasoned, not measured: that a price helps is measured.
//
// A game may count such a card itself, in what its modules make of a won fight. There a leaf adds nothing (`counted`).

import type { CardInstance, EncSim, Game, RunState, Sym } from "@yard/core";
import * as core from "@yard/core";
import { SYMBOLS } from "@yard/core";
import type { DeckChange } from "./deck-change.ts";
import { deckChange } from "./deck-change.ts";
import { runPolicyFor } from "./own-table.ts";
import { cardFeatures, dot } from "./policy.ts";

// What the oldest builds' core has not: there no module says what a fight or a deck is worth.
const { mechValue, mechWonValue, modulesOf } = core as Partial<Pick<typeof core, "mechValue" | "mechWonValue" | "modulesOf">>;

const NO_SHARES = Object.fromEntries(SYMBOLS.map((s) => [s, 0])) as Record<Sym, number>;
const worths = new WeakMap<Game, (c: CardInstance) => number>();

/** What the run policy says a card is worth, in health over an act (its weights' unit, run-policy.ts), whatever deck it is in. */
function worthIn(game: Game): (c: CardInstance) => number {
  let of = worths.get(game);
  if (of === undefined) {
    const { weights, rates } = runPolicyFor(game);
    const known = new Map<string, number>();
    of = (c) => {
      const key = c.tier > 0 ? `${c.card}+` : c.card;
      let v = known.get(key);
      if (v === undefined) known.set(key, (v = dot(weights, cardFeatures(game, c.card, c.tier > 0, rates, NO_SHARES))));
      return v;
    };
    worths.set(game, of);
  }
  return of;
}

/** The acts whose fights are still to come after this one: the acts after this, and the share of this act's days left. */
function actsToCome(es: EncSim): number {
  const { acts, economy } = es.game.content;
  const after = acts.length - 1 - acts.findIndex((a) => a.act === es.run.act);
  return after + (es.enc.tier === "boss" ? 0 : Math.max(0, 1 - es.run.day / Math.max(1, economy.daysPerAct)));
}

/**
 * The fights of an act a card of today's deck stands for, where the whole deck is priced. An act has about seven, but the
 * deck is read as it is now, and every card that joins it later takes some of this one's draws. Two an act comes to about
 * seven at the start of a run of four acts.
 */
const FIGHTS = 2;

/** What a deck is worth, in health a fight, as the game's modules say it; undefined where none does. A build from before core had the name says none. */
const deckWorthOf = (game: Game) => modulesOf?.(game).find((m) => m.deckWorth !== undefined)?.deckWorth;

const isNone = ({ gone, came }: DeckChange): boolean => gone.length === 0 && came.length === 0;

/**
 * What a leaf of the search adds for the cards this fight has taken out of the run's deck for good, or put into it: their
 * worth to the fights to come, in health; 0 where it did neither, or where the game's own modules count them.
 */
export function lastingValue(es: EncSim): number {
  const change = deckChange(es);
  return isNone(change) || counted(es, change) ? 0 : worthOf(es, change);
}

/**
 * The same for a whole fight, for a reader that hears no module: from the last position in the fight and the run it left,
 * so that a card the last play took counts too.
 */
export function lastingOver(last: EncSim, left: RunState): number {
  const deck = { ...last.run.deck, ...left.deck };
  for (const c of Object.values(last.run.deck)) if (c.lifetime === "run" && left.deck[c.uid] === undefined) deck[c.uid] = { ...c, lifetime: "encounter" };
  const es = { ...last, run: { ...last.run, deck } };
  const change = deckChange(es);
  return isNone(change) ? 0 : worthOf(es, change);
}

/**
 * Whether the game's modules count the change themselves: what they make of a won fight moves when the deck is put back as
 * the fight found it. A module that charges a sum that does not depend on the deck is not seen.
 */
function counted(es: EncSim, { gone, came }: DeckChange): boolean {
  const deck = { ...es.run.deck };
  for (const c of gone) deck[c.uid] = { ...c, lifetime: "run" };
  for (const c of came) deck[c.uid] = { ...c, lifetime: "encounter" };
  const run = { ...es.run, deck };
  return Math.abs(wonWorth(es) - wonWorth({ ...es, run, state: { ...es.state, run } })) > 1e-9;
}

/**
 * What the modules make of a fight won now: what they state for one (core `mechWonValue`), else their `value` read as if the
 * fight had ended here. Read of the open fight, that `value` held what stands in it too: on 2026-12-23 the Beast's cage was
 * worth 1645 open and 4.5 won, so the search held its open fight worth 1573 and its win 210, and ended turn after turn
 * without a card, to the hundredth, where one card won.
 */
export function wonWorth(es: EncSim): number {
  return mechWonValue?.(es) ?? mechValue?.(es.enc.outcome === "victory" ? es : { ...es, enc: { ...es.enc, outcome: "victory" } }) ?? 0;
}

const worthOf = (es: EncSim, change: DeckChange): number => actsToCome(es) * (wholeDeck(es, change) ?? byTheCard(es, change));

/** The change of the deck's worth over an act's fights, by what a module says the whole deck is worth; undefined where none does. */
function wholeDeck(es: EncSim, { gone, came }: DeckChange): number | undefined {
  const worth = deckWorthOf(es.game);
  if (worth === undefined) return undefined;
  const cards = (of: readonly CardInstance[]) => of.map((c) => ({ card: c.card, upgraded: c.tier > 0 }));
  const kept = Object.values(es.run.deck).filter((c) => c.lifetime === "run" && !came.includes(c));
  return FIGHTS * (worth(es.game, cards([...kept, ...came])) - worth(es.game, cards([...kept, ...gone])));
}

/** The same, each card by itself against the mean of the deck the fight began with, junk aside. */
function byTheCard(es: EncSim, { gone, came }: DeckChange): number {
  const worth = worthIn(es.game);
  const began = Object.values(es.run.deck).filter((c) => (c.lifetime === "run" || gone.includes(c)) && !came.includes(c) && es.game.content.cards[c.card]?.type !== "junk");
  const mean = began.reduce((a, c) => a + worth(c), 0) / Math.max(1, began.length);
  return gone.reduce((a, c) => a + mean - worth(c), 0) + came.reduce((a, c) => a + worth(c) - mean, 0);
}
