// What the page reads straight from the pack: a card's face at a tier, its upgrades, and the game's words with a meaning.

import type { CardDef, Op, RelicId } from "../../../packages/core/src/index.ts";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import type { CardFace } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { ONCE } from "../mechanics/things.ts";
import { termsOf } from "../../../packages/wiki/src/game-terms.ts";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import type { ShellId } from "../mechanics/shells.ts";
import { kindBy } from "../mechanics/shells.ts";
import { terms as own, termsIn } from "../wiki/terms.ts";
import { glyphs, wordGlyph } from "./glyphs.tsx";

/** The game's words and its statuses, for every sentence the page draws. */
export const terms = termsOf(game, own);
/** Them made ready to find. The shell's own are without a word that is the game's title, and so a card that begins with "Moult" had nothing said of it (2026-12-24). */
export const RULES = compileTerms(terms);

type Said = { readonly terms: typeof terms; readonly rules: typeof RULES };
const OWN: Said = { terms, rules: RULES }, saidIn = new Map<string, Said>();
let said = OWN;
/** The page is drawn of a run in this shell, or of none: every note on a word from here on is true in it. The kit asks `words.terms` anew for each it opens, and hands no run with the question. */
export function wornNow(shell: ShellId | null): void {
  if (shell === null) { said = OWN; return; }
  let now = saidIn.get(shell);
  if (now === undefined) {
    const all = termsOf(game, termsIn(kindBy(shell)));
    saidIn.set(shell, (now = { terms: all, rules: compileTerms(all) }));
  }
  said = now;
}
export const termsNow = (): Said => said;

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

/** What a card is about by its own words, for one whose rule is the game's: the first of these it names. */
const NAMES = [["limb", "limb"], ["moult", "moult"], ["Shell", "guard"], ["Might", "grit"], ["energy", "energy"], ["raw", "draw"]] as const;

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
  return does.map(opGlyph).find((g) => g !== null && g !== "act") ?? NAMES.find(([word]) => cardTextAt({ game, combat: null }, def, tier).includes(word))?.[1] ?? "act";
}

/** The key of a card's picture. Until it is painted, or while it loads, its glyph stands in the same place (art.tsx `emblem`), so all cards share one face. A jar is drawn by its own key. */
export const artOf = (id: string): string | null => (id.startsWith("jar_") || cards[id] === undefined ? null : `card/${id}`);

/** What stands in its corner: nothing on one that cannot be played. */
function costAt(def: CardDef, tier: number): number | null {
  if (def.type === "junk") return null;
  const side = tier > 0 ? def.upgraded : def.base;
  return side.keywords.includes("unplayable") ? null : side.cost;
}
const faceAt = (def: CardDef, tier: number): CardFace => ({
  uid: 0, id: def.id, tier, title: def.name, text: cardTextAt({ game, combat: null }, def, tier), kind: def.type, rarity: def.rarity, art: artOf(def.id),
  glyph: glyphOf(def.id, tier), cost: costAt(def, tier), upgraded: tier > 0,
});
/** A card's words in a fight: a count's rule as printed, then what it comes to now ("Now 7."), where the engine says the number alone. */
export function spokenText(card: string, tier: number, live: string): string {
  const printed = cards[card] === undefined ? live : cardTextAt({ game, combat: null }, cards[card]!, tier);
  const n = /for each/.test(printed) && !/for each/.test(live) ? /\d+/.exec(live)?.[0] : undefined;
  return n === undefined ? live : `${printed} Now ${n}.`;
}
const defOf = (face: CardFace): CardDef | undefined => cards[face.id ?? ""] ?? Object.values(cards).find((d) => d.name === face.title.replace(/\s*\++$/, ""));

/** A face that names no picture, with its own. */
export const withArt = (face: CardFace): CardFace => (face.art !== null ? face : { ...face, art: artOf(defOf(face)?.id ?? "") });

export const cardFace = (id: string): CardFace | null => (cards[id] === undefined ? null : faceAt(cards[id]!, 0));
export function upgradesOf(face: CardFace): readonly CardFace[] | null {
  const def = defOf(face);
  return def === undefined ? null : def.type === "junk" || face.upgraded ? [] : [faceAt(def, 1)];
}

/** What a card says and costs with her relics; and where that is not what is printed on it, that, and the relics that change it. */
export function underRelics(face: CardFace, relics: readonly string[]): { readonly face: CardFace; readonly printed: string; readonly by: readonly string[] } {
  const def = defOf(face), tier = face.upgraded ? 1 : 0;
  if (def === undefined) return { face, printed: face.text, by: [] };
  const says = (of: readonly string[]): string => cardTextAt({ game, combat: null, relics: of as readonly RelicId[] }, def, tier), text = says(relics), printed = says([]);
  const by = text === printed ? [] : relics.filter((r) => says([r]) !== printed).map((r) => game.content.relics[r as RelicId]?.name ?? r);
  return { face: { ...face, text, cost: face.cost === null || !relics.includes(ONCE) ? face.cost : 0 }, printed, by };
}
/** What it is made better, with her relics. */
export function betterWith(face: CardFace, relics: readonly string[]): CardFace | undefined {
  const up = upgradesOf(face)?.[0];
  return up === undefined ? undefined : underRelics(up, relics).face;
}
