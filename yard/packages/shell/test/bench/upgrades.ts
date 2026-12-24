// A card's upgrades on the scaffold's pack (game.ts `GameClient.upgradesOf`; the kit's GRAMMAR.md rule 7): each tier
// above the face's, up to the pack's top (Tuning.topTier, 1 when unset), as the card it becomes, its text as an offer
// prints it (no fight's numbers). The bench and bench-wiki give it, so a held card on either shows what it becomes.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { cardTextAt } from "../../../../packages/core/src/index.ts";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { game } from "../../../../harness/scaffold/content/index.ts";

const cards = game.content.cards as Readonly<Record<string, CardDef>>;

/** The pack's card a face is of: by its id where it names one, else by its title (an upgrade's "+" left off). */
export function packCard(face: CardFace): CardDef | null {
  if (face.id !== undefined) return cards[face.id] ?? null;
  const title = face.title.replace(/\s*\++$/, "").trim().toLowerCase();
  return Object.values(cards).find((d) => d.name.toLowerCase() === title) ?? null;
}

/** A card of the pack at a tier, as an offer prints it. */
export function packFace(def: CardDef, tier: number): CardFace {
  const cost = def.type === "junk" ? null : (tier > 0 ? def.upgraded : def.base).cost;
  return { uid: 0, id: def.id, tier, title: def.name, text: cardTextAt({ game, combat: null }, def, tier), kind: def.type, rarity: def.rarity, art: null, glyph: def.type === "attack" ? "hit" : def.type === "junk" ? "junk" : "guard", cost, upgraded: tier > 0 };
}

/** What a face becomes by each upgrade left to it, in order; none for Junk or a card at the top; null for no card of the pack. */
export function upgradesOf(face: CardFace): readonly CardFace[] | null {
  const def = packCard(face);
  if (def === null) return null;
  if (def.type === "junk") return [];
  const top = game.content.tuning.topTier ?? 1;
  const from = face.tier ?? (face.upgraded ? 1 : 0);
  const out: CardFace[] = [];
  for (let t = from + 1; t <= top; t++) out.push(packFace(def, t));
  return out;
}
