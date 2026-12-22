// What a fight does to the run's own deck, priced. The search plays one fight and values where it leaves it, so a card that
// left the deck for good cost nothing: under a rule that takes the first card played each fight, the search opened with
// its best card and had none of them left at the end (found 2026-12-22). A person feeds such a rule a card he is glad to
// be rid of.
//
// The price is what the deck loses, in health. A draw of the lost card becomes a draw of another card of the deck, so a
// card counts by how far its worth stands above the mean of the cards there: a starter below it is a gain to lose, a
// chosen card above it a loss. A card that came in for good is the same sum the other way round. The worth is the run
// policy's own, the one it takes, buys and removes cards by (the card's features and what its module says of it).

import type { CardInstance, EncSim, Game, Sym } from "@yard/core";
import { SYMBOLS } from "@yard/core";
import { deckChange } from "./deck-change.ts";
import { runPolicyFor } from "./own-table.ts";
import { cardFeatures, dot } from "./policy.ts";

/**
 * How much of a card's worth over the fights to come a fight now is charged. The run policy's weights are in health over
 * one act (run-policy.ts), so 1 charges every act still to come.
 */
const SIZE = Number(process.env["YARD_LASTING"] ?? 1);

const NO_SHARES = Object.fromEntries(SYMBOLS.map((s) => [s, 0])) as Record<Sym, number>;
const worths = new WeakMap<Game, (c: CardInstance) => number>();

/** What the run policy says a card is worth, in health over an act, whatever deck it is in. */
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

/** What the cards this fight has taken out of the run's deck for good, or put into it, are worth to the fights to come, in health; 0 where it did neither. */
export function lastingValue(es: EncSim): number {
  const { gone, came } = deckChange(es);
  if (gone.length === 0 && came.length === 0) return 0;
  const worth = worthIn(es.game);
  const brought = Object.values(es.run.deck).filter((c) => (c.lifetime === "run" || gone.includes(c)) && !came.includes(c) && es.game.content.cards[c.card]?.type !== "junk");
  const mean = brought.reduce((a, c) => a + worth(c), 0) / Math.max(1, brought.length);
  const change = gone.reduce((a, c) => a + mean - worth(c), 0) + came.reduce((a, c) => a + worth(c) - mean, 0);
  return SIZE * actsToCome(es) * change;
}
