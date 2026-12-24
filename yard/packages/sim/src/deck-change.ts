// What the fight that is on has done to the run's own deck: the cards it has taken for good, and those it has added for
// good. The leaf prices it (lasting.ts), and the search's keys tell two positions apart by it (model.ts, rest-key.ts).
// A file of its own, laid into a hosted build by kit-mend.ts.

import type { CardInstance, EncSim } from "@yard/core";

export type DeckChange = {
  readonly gone: readonly CardInstance[];
  readonly came: readonly CardInstance[];
  /** Made for this fight alone: the run keeps none of them, and the leaf prices none. */
  readonly lent: readonly CardInstance[];
};

const UNCHANGED: DeckChange = { gone: [], came: [], lent: [] };

/**
 * The cards of the run's deck this fight has taken for good, those it has added for good, and those it has made for itself. Core keeps a card lost for
 * the run in the deck until the fight ends, as a card for the fight alone (zones.ts `loseForRun`); a card made in the
 * fight has the fight's key in its origin (lookup.ts `gainPlace`), and one the run brought has not.
 */
export function deckChange(es: EncSim): DeckChange {
  let gone: CardInstance[] | null = null;
  let came: CardInstance[] | null = null;
  let lent: CardInstance[] | null = null;
  const { key } = es.enc;
  for (const c of Object.values(es.run.deck)) {
    if (c.lifetime !== "encounter" && c.lifetime !== "run") continue;
    const made = c.origin.length > key.length && c.origin[key.length] === "/" && c.origin.startsWith(key);
    if (c.lifetime === "encounter") (made ? (lent ??= []) : (gone ??= [])).push(c);
    else if (made) (came ??= []).push(c);
  }
  return gone === null && came === null && lent === null ? UNCHANGED : { gone: gone ?? [], came: came ?? [], lent: lent ?? [] };
}

const none = (cards: readonly CardInstance[]): boolean => cards.length === 0;

/**
 * What a position's key says of the deck the fight leaves the run, and of the cards it has made for itself; empty where
 * there is neither. The other keys know such a card by its number alone, and what comes under a number can be a draw nobody
 * knows (a card that lays out three others). `alike` says nothing of those: outcomeKey has every card by its name.
 */
export function deckKey(es: EncSim, alike = false): string {
  const { gone, came, lent } = deckChange(es);
  const names = (cards: readonly CardInstance[]): string => cards.map((c) => `${alike ? "" : `${c.uid}:`}${c.card}+${c.tier}`).sort().join(",");
  const kept = none(gone) && none(came) ? "" : `|gone ${names(gone)}|came ${names(came)}`;
  return alike || none(lent) ? kept : `${kept}|lent ${names(lent)}`;
}
