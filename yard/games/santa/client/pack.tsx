// What the page reads straight from the pack: a card's face at a tier, its upgrades, and the game's words with a meaning.

import type { CardDef, Op } from "../../../packages/core/src/index.ts";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { termsOf } from "../../../packages/wiki/src/game-terms.ts";
import { terms as own } from "../wiki/terms.ts";
import { glyphs, wordGlyph } from "./glyphs.tsx";
import { PICTURES } from "./painted.ts";
import { INK } from "./skin.tsx";

/** The game's words and its statuses, for every sentence the page draws. */
export const terms = termsOf(game, own);

const cards = game.content.cards as Readonly<Record<string, CardDef>>;

/** What an operation is drawn by, or null for one with no picture of its own. */
function opGlyph(op: Op): string | null {
  switch (op.op) {
    case "damage":
      return "hit";
    case "block":
      return "guard";
    case "gainEnergy":
      return "energy";
    case "draw":
    case "scry":
      return "draw";
    case "applyStatus":
      return op.status in glyphs ? op.status : null;
    case "gainGrit":
      return "grit";
    case "mech":
      return wordGlyph(op.ev, op.id);
    default:
      return null;
  }
}

/**
 * The symbol in a card's picture window until the card has its picture: the first thing it does that has one. It is read
 * as what the card does, so a shield stands only on a card that gives Block.
 */
export function glyphOf(id: string, tier: number): string {
  const def = cards[id];
  if (def === undefined) return "act";
  if (def.type === "junk") return "junk";
  if (def.type === "attack") return "hit";
  const side = tier > 0 ? "upgraded" : "base";
  const does = [...def[side].effect, ...(def.type === "habit" ? def[side].passives.triggers.flatMap((t) => t.effect) : [])];
  return does.map(opGlyph).find((g) => g !== null && g !== "act") ?? "act";
}

const faceAt = (def: CardDef, tier: number): CardFace => ({
  uid: 0, id: def.id, tier, title: def.name, text: cardTextAt({ game, combat: null }, def, tier), kind: def.type, rarity: def.rarity, art: PICTURES[`card.${def.id}`] === undefined ? null : `card/${def.id}`,
  glyph: glyphOf(def.id, tier), cost: def.type === "junk" ? null : (tier > 0 ? def.upgraded : def.base).cost, upgraded: tier > 0,
});
const defOf = (face: CardFace): CardDef | undefined => cards[face.id ?? ""] ?? Object.values(cards).find((d) => d.name === face.title.replace(/\s*\++$/, ""));

export const cardFace = (id: string): CardFace | null => (cards[id] === undefined ? null : faceAt(cards[id]!, 0));
/** A card that is not painted yet as the built wiki shows it (packages/wiki/bin/which-game.ts): its sign, pale on the night, as the window of its face has it here. */
export function cardPicture(id: string, w: number, h: number): { readonly w: number; readonly h: number; readonly image: string } | null {
  const face = cardFace(id), size = h / 2;
  if (face === null || face.art !== null) return null;
  return { w, h, image: `<rect width="${w}" height="${h}" fill="${INK.night}"/><g transform="translate(${(w - size) / 2} ${(h - size) / 2}) scale(${size / 24})" color="${INK.snow}">${glyphs[face.glyph ?? "act"]!.svg}</g>` };
}
export function upgradesOf(face: CardFace): readonly CardFace[] | null {
  const def = defOf(face);
  return def === undefined ? null : def.type === "junk" || face.upgraded ? [] : [faceAt(def, 1)];
}
