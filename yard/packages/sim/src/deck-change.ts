// What the fight that is on has done to the run's own deck: the cards it has taken for good, and those it has added for
// good. The leaf prices it (lasting.ts), and the search's keys tell two positions apart by it (model.ts, rest-key.ts).
// A file of its own, laid into a hosted build by kit-mend.ts.

import type { CardInstance, EncSim } from "@yard/core";

export type DeckChange = { readonly gone: readonly CardInstance[]; readonly came: readonly CardInstance[] };

const UNCHANGED: DeckChange = { gone: [], came: [] };

/**
 * The cards of the run's deck this fight has taken for good, and those it has added for good. Core keeps a card lost for
 * the run in the deck until the fight ends, as a card for the fight alone (zones.ts `loseForRun`); a card made in the
 * fight has the fight's key in its origin (lookup.ts `gainPlace`), and one the run brought has not.
 */
export function deckChange(es: EncSim): DeckChange {
  let gone: CardInstance[] | null = null;
  let came: CardInstance[] | null = null;
  const here = `${es.enc.key}/`;
  for (const uid in es.run.deck) {
    const c = es.run.deck[uid as unknown as keyof typeof es.run.deck]!;
    if (c.lifetime !== "encounter" && c.lifetime !== "run") continue;
    const made = String(c.origin).startsWith(here);
    if (c.lifetime === "encounter" && !made) (gone ??= []).push(c);
    else if (c.lifetime === "run" && made) (came ??= []).push(c);
  }
  return gone === null && came === null ? UNCHANGED : { gone: gone ?? [], came: came ?? [] };
}

/** What a position's key says of the deck the fight leaves the run; empty where the fight has not changed it. */
export function deckKey(es: EncSim, alike = false): string {
  const change = deckChange(es);
  if (change === UNCHANGED) return "";
  const names = (cards: readonly CardInstance[]): string => cards.map((c) => `${alike ? "" : `${c.uid}:`}${c.card}+${c.tier}`).sort().join(",");
  return `|gone ${names(change.gone)}|came ${names(change.came)}`;
}
