// What the page reads straight from the pack: a card's face at a tier, its upgrades, and the game's words with a meaning.

import type { CardDef } from "../../../packages/core/src/index.ts";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { termsOf } from "../../../packages/wiki/src/game-terms.ts";
import { terms as own } from "../wiki/terms.ts";

/** The game's words and its statuses, for every sentence the page draws. */
export const terms = termsOf(game, own);

const cards = game.content.cards as Readonly<Record<string, CardDef>>;

const faceAt = (def: CardDef, tier: number): CardFace => ({
  uid: 0, id: def.id, tier, title: def.name, text: cardTextAt({ game, combat: null }, def, tier), kind: def.type, rarity: def.rarity, art: null,
  glyph: def.type === "attack" ? "hit" : def.type === "junk" ? "junk" : "guard", cost: def.type === "junk" ? null : (tier > 0 ? def.upgraded : def.base).cost, upgraded: tier > 0,
});
/** A card's words in a fight: a count's rule as printed, then what it comes to now ("Now 7."), where the engine says the number alone. */
export function spokenText(card: string, tier: number, live: string): string {
  const printed = cards[card] === undefined ? live : cardTextAt({ game, combat: null }, cards[card]!, tier);
  const n = /for each/.test(printed) && !/for each/.test(live) ? /\d+/.exec(live)?.[0] : undefined;
  return n === undefined ? live : `${printed} Now ${n}.`;
}
const defOf = (face: CardFace): CardDef | undefined => cards[face.id ?? ""] ?? Object.values(cards).find((d) => d.name === face.title.replace(/\s*\++$/, ""));

export const cardFace = (id: string): CardFace | null => (cards[id] === undefined ? null : faceAt(cards[id]!, 0));
export function upgradesOf(face: CardFace): readonly CardFace[] | null {
  const def = defOf(face);
  return def === undefined ? null : def.type === "junk" || face.upgraded ? [] : [faceAt(def, 1)];
}
