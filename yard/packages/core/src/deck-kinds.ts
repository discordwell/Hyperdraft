// The kinds of deck a game means to be won with, the same field in every game (`Game.deckKinds`): a reading forces each
// kind in turn and says how often it wins.

import type { CardId } from "./ids.ts";
import type { Game } from "./rules.ts";

export type DeckKind = {
  readonly id: string;
  /** What a player would call it: "the Show". */
  readonly name: string;
  /** The cards that make a deck this kind, those it is built around and those that feed them. A card two kinds want is in both. */
  readonly cards: readonly CardId[];
};

/** The game's kinds of deck; none where it names none. A card a kind names that the pack lacks is an error, never a silent gap. */
export function deckKindsOf(game: Game): readonly DeckKind[] {
  const kinds = game.deckKinds ?? [];
  for (const k of kinds) {
    if (k.cards.length === 0) throw new Error(`${game.content.name}: the kind of deck '${k.id}' names no card`);
    const lacks = k.cards.filter((c) => !(c in game.content.cards));
    if (lacks.length > 0) throw new Error(`${game.content.name}: the kind of deck '${k.id}' names ${lacks.join(", ")}, which the pack does not hold`);
  }
  return kinds;
}
