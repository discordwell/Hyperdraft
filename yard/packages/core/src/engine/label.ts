// How a card is named with what it has been upgraded to: the one place every screen, every line of the log and every
// rule's text takes it from.

import type { CardDef } from "../content.ts";
import type { CardId, CardUid } from "../ids.ts";
import { mechTierWord } from "../mechanic.ts";
import type { Game } from "../rules.ts";
import { starterTier } from "../run/off-duty.ts";
import type { RunState } from "../state.ts";
import { cardDef, cardOf } from "./lookup.ts";

/**
 * How a card's tier reads (X4c; ask T4-tier-word): the game's word for it (a module's `tierWord`: "bluesilver"), or,
 * with none, `plus` "+" marks, one for each tier above the game's starting tier (Tuning.starterTier). `cardLabel` says
 * it: "Pick (bluesilver)", "Jab+".
 */
export type TierMark = { readonly word: string | null; readonly plus: number };

/**
 * How a card's tier reads, the one place every reader takes it from (X4c): the game's word for the tier where a module
 * words tiers, else a "+" for each tier above the starting tier. Junk has no upgrade and reads by its name alone.
 */
export function tierMark(game: Game, def: CardDef, tier: number): TierMark {
  if (def.type === "junk") return { word: null, plus: 0 };
  const word = mechTierWord(game, tier);
  return word !== null ? { word, plus: 0 } : { word: null, plus: Math.max(0, tier - starterTier(game)) };
}

/** A card's name with its tier as every screen says it: "Pick (bluesilver)", "Jab+", "Jab". */
export function cardLabel(c: { readonly name: string; readonly tierMark: TierMark }): string {
  return c.tierMark.word !== null ? `${c.name} (${c.tierMark.word})` : `${c.name}${"+".repeat(c.tierMark.plus)}`;
}

/** A kind of card at a tier, as `cardLabel` says it: what a rule or an offer names that is in no deck yet. */
export function kindSaid(game: Game, card: CardId, tier: number): string {
  const def = cardDef(game.content, card);
  return cardLabel({ name: def.name, tierMark: tierMark(game, def, tier) });
}

/**
 * A card of the run by its uid, as a rule's text or the log says it. The owner, 2026-12-24, for every game: "cards should
 * show if they have an upgrade or not. Little + next to the card title!" So a rule never says `defOf(...).name`
 * (packages/client/test/shared/card-names.test.ts).
 */
export const cardSaid = (game: Game, run: RunState, uid: CardUid): string => kindSaid(game, cardOf(run, uid).card, cardOf(run, uid).tier);
